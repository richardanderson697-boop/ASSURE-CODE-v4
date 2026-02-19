import {
  Injectable,
  Logger,
  NotFoundException,
  PaymentRequiredException,
  ForbiddenException,
} from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { SupabaseService } from '../common/supabase.service';
import { WorkspacesService } from '../workspaces/workspaces.service';
import { KafkaService } from '../kafka/kafka.service';

export interface SubmitJobInput {
  workspaceId: string;
  userId: string;
  projectIdea: string;
  jurisdictions: string[];
  frameworks: string[];
  existingSpec?: string;
}

export interface JobStatusResponse {
  jobId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  errorMessage?: string;
  completedAt?: string;
}

@Injectable()
export class ComplianceService {
  private readonly logger = new Logger(ComplianceService.name);

  constructor(
    private readonly supabase: SupabaseService,
    private readonly workspaces: WorkspacesService,
    private readonly kafka: KafkaService,
  ) {}

  async submitJob(input: SubmitJobInput): Promise<{ jobId: string; queuePosition: number }> {
    // Check plan limits
    const usage = await this.workspaces.checkReportLimit(input.workspaceId);
    if (!usage.allowed) {
      throw new PaymentRequiredException(
        `Monthly report limit reached (${usage.used}/${usage.limit}). Upgrade your plan to continue.`,
      );
    }

    // Increment report count
    try {
      await this.workspaces.incrementReportCount(input.workspaceId);
    } catch (error) {
      this.logger.error(`Failed to increment report count: ${error}`);
    }

    const jobId = uuidv4();

    // Insert job record
    await this.supabase.db.from('compliance_jobs').insert({
      id: jobId,
      workspace_id: input.workspaceId,
      user_id: input.userId,
      project_idea: input.projectIdea,
      jurisdictions: input.jurisdictions,
      frameworks: input.frameworks,
      existing_spec: input.existingSpec,
      status: 'pending',
      progress: 0,
    });

    // Publish to Kafka
    await this.kafka.publish('compliance.jobs', {
      jobId,
      workspaceId: input.workspaceId,
      userId: input.userId,
      projectIdea: input.projectIdea,
      jurisdictions: input.jurisdictions,
      frameworks: input.frameworks,
      existingSpec: input.existingSpec,
    });

    this.logger.log(`Job ${jobId} submitted for workspace ${input.workspaceId}`);

    return { jobId, queuePosition: 1 };
  }

  async getJobStatus(jobId: string, workspaceId: string): Promise<JobStatusResponse> {
    const { data, error } = await this.supabase.db
      .from('compliance_jobs')
      .select('*')
      .eq('id', jobId)
      .single();

    if (error || !data) {
      throw new NotFoundException('Job not found');
    }

    if (data.workspace_id !== workspaceId) {
      throw new ForbiddenException('Access denied');
    }

    return {
      jobId: data.id,
      status: data.status,
      progress: data.progress,
      errorMessage: data.error_message,
      completedAt: data.completed_at,
    };
  }

  async getReport(jobId: string, workspaceId: string) {
    const { data, error } = await this.supabase.db
      .from('compliance_jobs')
      .select('*')
      .eq('id', jobId)
      .single();

    if (error || !data) {
      throw new NotFoundException('Job not found');
    }

    if (data.workspace_id !== workspaceId) {
      throw new ForbiddenException('Access denied');
    }

    if (data.status !== 'completed') {
      throw new NotFoundException('Report not ready — job still processing');
    }

    return {
      jobId: data.id,
      report: data.report_data,
      createdAt: data.created_at,
      completedAt: data.completed_at,
    };
  }

  async listJobs(workspaceId: string, page: number, limit: number) {
    const offset = (page - 1) * limit;

    const { data, error, count } = await this.supabase.db
      .from('compliance_jobs')
      .select('*', { count: 'exact' })
      .eq('workspace_id', workspaceId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      this.logger.error(`Failed to list jobs: ${error.message}`);
      throw new Error('Failed to list jobs');
    }

    return {
      jobs: data.map((row) => ({
        jobId: row.id,
        status: row.status,
        progress: row.progress,
        projectIdea: row.project_idea,
        createdAt: row.created_at,
        completedAt: row.completed_at,
      })),
      total: count,
      page,
      limit,
    };
  }
}
