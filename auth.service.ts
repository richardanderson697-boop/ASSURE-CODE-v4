import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { SupabaseService } from '../common/supabase.service';

export interface JwtPayload {
  sub: string; // userId
  email: string;
  workspaceId: string;
  plan: 'free' | 'pro' | 'enterprise';
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly supabase: SupabaseService,
  ) {}

  /**
   * Exchange a Supabase access token for an Assure Code JWT.
   * The JWT includes workspaceId and plan tier for authorization.
   */
  async exchangeToken(supabaseAccessToken: string): Promise<{ accessToken: string }> {
    // Verify the Supabase token and get the user
    const { data: { user }, error } = await this.supabase.client.auth.getUser(supabaseAccessToken);

    if (error || !user) {
      this.logger.warn('Invalid Supabase token');
      throw new UnauthorizedException('Invalid Supabase token');
    }

    // Get the user's workspace
    const { data: workspace, error: wsError } = await this.supabase.db
      .from('workspaces')
      .select('id, plan')
      .eq('owner_id', user.id)
      .single();

    if (wsError || !workspace) {
      this.logger.warn(`No workspace found for user ${user.id}`);
      throw new UnauthorizedException('No workspace found for this user');
    }

    const payload: JwtPayload = {
      sub: user.id,
      email: user.email!,
      workspaceId: workspace.id,
      plan: workspace.plan,
    };

    const accessToken = await this.jwt.signAsync(payload);

    this.logger.log(`JWT issued for user ${user.id} (workspace: ${workspace.id})`);

    return { accessToken };
  }

  async validateUser(userId: string): Promise<JwtPayload | null> {
    const { data: workspace } = await this.supabase.db
      .from('workspaces')
      .select('id, plan')
      .eq('owner_id', userId)
      .single();

    if (!workspace) return null;

    const { data: { user } } = await this.supabase.client.auth.admin.getUserById(userId);
    if (!user) return null;

    return {
      sub: userId,
      email: user.email!,
      workspaceId: workspace.id,
      plan: workspace.plan,
    };
  }
}
