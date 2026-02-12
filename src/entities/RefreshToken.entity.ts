import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from './base.entity';
import { Profile } from './Profile.entity';

@Entity('refresh_tokens')
@Index(['token'])
@Index(['profileId'])
export class RefreshToken extends BaseEntity {
  @Column()
  token: string;

  @Column({ name: 'profile_id' })
  profileId: string;

  @Column({ name: 'expires_at' })
  expiresAt: Date;

  @Column({ name: 'is_revoked', default: false })
  isRevoked: boolean;

  @Column({ name: 'revoked_at', nullable: true })
  revokedAt: Date;

  @Column({ name: 'user_agent', nullable: true })
  userAgent: string;

  @Column({ name: 'ip_address', nullable: true })
  ipAddress: string;

  // Relations
  @ManyToOne(() => Profile, (profile) => profile.refreshTokens, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'profile_id' })
  profile: Profile;
}
