/**
 * Builder · une requête HTTP : une URL obligatoire, puis des options (méthode, en-têtes qui
 * s'accumulent, corps, délai). `build()` vérifie l'ensemble et livre un objet figé.
 * C'est la forme de `HttpRequest.newBuilder()` en Java ou de `reqwest` en Rust.
 */

export type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

export interface HttpRequest {
	readonly url: string;
	readonly method: Method;
	readonly headers: Readonly<Record<string, string>>;
	readonly body?: string;
	readonly timeoutMs: number;
}

// #region builder
export class RequestBuilder {
	private method: Method = 'GET';
	private readonly headers: Record<string, string> = {};
	private body?: string;
	private timeoutMs = 30_000;

	constructor(private readonly url: string) {}

	post(body: string): this {
		this.method = 'POST';
		this.body = body;
		return this;
	}

	header(name: string, value: string): this {
		this.headers[name.toLowerCase()] = value; // les en-têtes s'accumulent
		return this;
	}

	timeout(ms: number): this {
		this.timeoutMs = ms;
		return this;
	}

	/** Tout est vérifié ici, d'un coup : aucune requête à moitié valide ne sort. */
	build(): HttpRequest {
		if (!/^https?:\/\//.test(this.url)) throw new Error(`URL invalide : ${this.url}`);
		if (this.timeoutMs <= 0) throw new Error('délai invalide');
		return Object.freeze({
			url: this.url,
			method: this.method,
			headers: Object.freeze({ ...this.headers }),
			body: this.body,
			timeoutMs: this.timeoutMs,
		});
	}
}

// const req = new RequestBuilder('https://api.example.com/orders')
//   .header('Authorization', `Bearer ${token}`)
//   .header('Accept', 'application/json')
//   .post(JSON.stringify(order))
//   .timeout(5_000)
//   .build();
// #endregion builder

// #region options
/** Quand tout est connu d'un coup, un objet d'options suffit, sans classe. */
export function request(options: {
	url: string;
	method?: Method;
	headers?: Record<string, string>;
	body?: string;
	timeoutMs?: number;
}): HttpRequest {
	const { url, method = 'GET', headers = {}, body, timeoutMs = 30_000 } = options;
	if (!/^https?:\/\//.test(url)) throw new Error(`URL invalide : ${url}`);
	return Object.freeze({ url, method, headers: Object.freeze({ ...headers }), body, timeoutMs });
}

// request({ url: 'https://api.example.com/orders', timeoutMs: 5_000 })
// #endregion options
