import { Repository } from 'typeorm';
import { AppDataSource } from '../config/database';
import { Profile } from '../entities/Profile.entity';
import { RefreshToken } from '../entities/RefreshToken.entity';
import { ActivityLog } from '../entities/activityLog.entity';
import { UserRole, ActivityAction } from '../types/enums';
import { hashPassword, comparePassword } from '../utils/password.util';
import { generateTokenPair, verifyToken } from '../utils/jwt.util';
import { ConflictError, UnauthorizedError, NotFoundError } from '../middleware/error.middleware';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface RegisterData {
  email: string;
  password: string;
  displayName: string;
  role?: UserRole;
  phoneNumber?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export class AuthService {
  private profileRepository: Repository<Profile>;
  private refreshTokenRepository: Repository<RefreshToken>;
  private activityLogRepository: Repository<ActivityLog>;

  constructor() {
    this.profileRepository = AppDataSource.getRepository(Profile);
    this.refreshTokenRepository = AppDataSource.getRepository(RefreshToken);
    this.activityLogRepository = AppDataSource.getRepository(ActivityLog);
  }

  /**
   * Register a new user
   */
  async register(data: RegisterData): Promise<{ profile: Profile; tokens: AuthTokens }> {
    // Check if email already exists
    const existingProfile = await this.profileRepository.findOne({
      where: { email: data.email },
    });

    if (existingProfile) {
      throw new ConflictError('Email already registered');
    }

    // Hash password
    const hashedPassword = await hashPassword(data.password);

    // Create profile
    const profile = this.profileRepository.create({
      email: data.email,
      displayName: data.displayName,
      role: data.role || UserRole.WAREHOUSE_STAFF,
      phoneNumber: data.phoneNumber,
      isActive: true,
      // In production, this would be stored in auth.users via Supabase
      // For now, we'll store a placeholder authUserId
      authUserId: `local_${Date.now()}`,
      passwordHash: hashedPassword,
    });

    // Note: In a real implementation with Supabase Auth,
    // you would call Supabase Auth API to create the user first
    const savedProfile = await this.profileRepository.save(profile);

    // Log activity
    await this.logActivity(savedProfile.id, ActivityAction.CREATE, 'profile', savedProfile.id);

    // Generate tokens
    const tokens = generateTokenPair({
      id: savedProfile.authUserId || savedProfile.id,
      email: savedProfile.email,
      role: savedProfile.role,
      profileId: savedProfile.id,
    });

    // Save refresh token
    await this.saveRefreshToken(savedProfile.id, tokens.refreshToken);

    return { profile: savedProfile, tokens };
  }

  /**
   * Login user
   */
  async login(data: LoginData): Promise<{ profile: Profile; tokens: AuthTokens }> {
    // Find profile by email
    const profile = await this.profileRepository.findOne({
      where: { email: data.email },
    });

    if (!profile) {
      throw new UnauthorizedError('Invalid credentials');
    }

    if (!profile.isActive) {
      throw new UnauthorizedError('Account is inactive');
    }

    // Verify password
    if (!profile.passwordHash) {
      throw new UnauthorizedError('Invalid credentials');
    }

    const isPasswordValid = await comparePassword(data.password, profile.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid credentials');
    }

    // Log activity
    await this.logActivity(profile.id, ActivityAction.LOGIN, 'profile', profile.id);

    // Generate tokens
    const tokens = generateTokenPair({
      id: profile.authUserId || profile.id,
      email: profile.email,
      role: profile.role,
      profileId: profile.id,
    });

    // Save refresh token
    await this.saveRefreshToken(profile.id, tokens.refreshToken);

    return { profile, tokens };
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshTokens(refreshToken: string): Promise<AuthTokens> {
    // Verify refresh token
    const payload = verifyToken(refreshToken);

    // Check if refresh token exists in DB and is not revoked
    const tokenRecord = await this.refreshTokenRepository.findOne({
      where: { token: refreshToken },
      relations: ['user'],
    });

    if (!tokenRecord) {
      throw new UnauthorizedError('Invalid refresh token');
    }

    if (tokenRecord.isRevoked) {
      throw new UnauthorizedError('Refresh token has been revoked');
    }

    if (new Date() > tokenRecord.expiresAt) {
      throw new UnauthorizedError('Refresh token has expired');
    }

    if (!tokenRecord.user.isActive) {
      throw new UnauthorizedError('Account is inactive');
    }

    // Generate new tokens
    const tokens = generateTokenPair({
      id: payload.id,
      email: payload.email,
      role: payload.role,
      profileId: payload.profileId,
    });

    // Revoke old refresh token and save new one
    tokenRecord.isRevoked = true;
    await this.refreshTokenRepository.save(tokenRecord);

    await this.saveRefreshToken(tokenRecord.userId, tokens.refreshToken);

    return tokens;
  }

  /**
   * Logout user (revoke refresh token)
   */
  async logout(refreshToken: string): Promise<void> {
    const tokenRecord = await this.refreshTokenRepository.findOne({
      where: { token: refreshToken },
    });

    if (tokenRecord) {
      tokenRecord.isRevoked = true;
      await this.refreshTokenRepository.save(tokenRecord);

      // Log activity
      await this.logActivity(tokenRecord.userId, ActivityAction.LOGOUT, 'profile', tokenRecord.userId);
    }
  }

  /**
   * Revoke all refresh tokens for a user
   */
  async revokeAllTokens(userId: string): Promise<void> {
    await this.refreshTokenRepository.update(
      { userId, isRevoked: false },
      { isRevoked: true },
    );
  }

  /**
   * Save refresh token to database
   */
  private async saveRefreshToken(userId: string, token: string): Promise<void> {
    const refreshToken = this.refreshTokenRepository.create({
      token,
      userId,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      isRevoked: false,
    });

    await this.refreshTokenRepository.save(refreshToken);
  }

  /**
   * Get profile by ID
   */
  async getProfileById(id: string): Promise<Profile> {
    const profile = await this.profileRepository.findOne({ where: { id } });

    if (!profile) {
      throw new NotFoundError('Profile');
    }

    return profile;
  }

  /**
   * Log activity
   */
  private async logActivity(
    userId: string,
    action: ActivityAction,
    entity: string,
    recordId?: string,
    oldValues?: Record<string, any>,
    newValues?: Record<string, any>,
  ): Promise<void> {
    const log = this.activityLogRepository.create({
      userId,
      action,
      entity,
      recordId,
      oldValues,
      newValues,
    });

    await this.activityLogRepository.save(log);
  }
}
