import { describe, expect, it } from 'vitest';
import { RequestBuilder, request } from './http-request';

describe('Builder : requête HTTP', () => {
	it('les valeurs nommées, les en-têtes qui s’accumulent, des valeurs par défaut', () => {
		const req = new RequestBuilder('https://api.example.com/orders')
			.header('Authorization', 'Bearer t0k3n')
			.header('Accept', 'application/json')
			.post('{"id":"o-1"}')
			.timeout(5_000)
			.build();
		expect(req).toEqual({
			url: 'https://api.example.com/orders',
			method: 'POST',
			headers: { authorization: 'Bearer t0k3n', accept: 'application/json' },
			body: '{"id":"o-1"}',
			timeoutMs: 5_000,
		});
		expect(new RequestBuilder('https://example.com').build().method).toBe('GET');
	});

	it('build() refuse une requête invalide, et l’objet livré est figé', () => {
		expect(() => new RequestBuilder('example.com').build()).toThrow('URL invalide');
		expect(() => new RequestBuilder('https://example.com').timeout(0).build()).toThrow('délai invalide');
		const req = new RequestBuilder('https://example.com').build();
		expect(Object.isFrozen(req) && Object.isFrozen(req.headers)).toBe(true);
	});

	it('variante : l’objet d’options', () => {
		expect(request({ url: 'https://example.com', timeoutMs: 5_000 }).timeoutMs).toBe(5_000);
	});
});
