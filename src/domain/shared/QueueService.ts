export interface QueueService {
  sendWelcomeEmail: (params: { email: string; name: string }) => void;
  sendBookCreatedEmail: (params: { userId: string; bookName: string }) => void;
}
