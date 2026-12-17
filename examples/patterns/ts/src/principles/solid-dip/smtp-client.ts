/** Tient lieu de bibliothèque d'envoi : garde les messages au lieu de les envoyer. */
export class SmtpClient {
	readonly sent: { to: string; subject: string; html: string }[] = [];

	send(to: string, subject: string, html: string): void {
		this.sent.push({ to, subject, html });
	}
}
