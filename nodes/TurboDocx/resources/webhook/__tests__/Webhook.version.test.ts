import { TurboDocx } from '../../../TurboDocx.node';
import { makeExecuteCtx, okResponse } from '../../../__tests__/helpers';

/**
 * `legacyFormat` picks the webhook's payload version (true = v1, false = v2). It is sent only when
 * the person set it: an API without payload versions rejects unknown keys.
 */
async function sentBody(params: Record<string, unknown>) {
	const http = jest.fn().mockResolvedValue(okResponse({ data: { name: 'signature' } }));
	const ctx = makeExecuteCtx({ itemCount: 1, params: { resource: 'webhook', ...params }, http });
	await TurboDocx.prototype.execute.call(ctx);
	return http.mock.calls[0][1].body;
}

const create = {
	operation: 'create',
	urls: '["https://example.com/hook"]',
	events: ['signature.document.completed'],
};
const createBody = {
	name: 'signature',
	urls: ['https://example.com/hook'],
	events: ['signature.document.completed'],
};

describe('Webhook payload version', () => {
	it('create sends nothing extra when the version is not set', async () => {
		expect(await sentBody(create)).toEqual(createBody);
		expect(await sentBody({ ...create, additionalFields: {} })).toEqual(createBody);
	});

	it.each([true, false])('create sends legacyFormat: %s when set', async (legacyFormat) => {
		expect(await sentBody({ ...create, additionalFields: { legacyFormat } })).toEqual({
			...createBody,
			legacyFormat,
		});
	});

	it('update sends nothing extra when the version is not set', async () => {
		expect(await sentBody({ operation: 'update', updateFields: { isActive: true } })).toEqual({
			isActive: true,
		});
	});

	it.each([true, false])('update sends legacyFormat: %s when set', async (legacyFormat) => {
		expect(await sentBody({ operation: 'update', updateFields: { legacyFormat } })).toEqual({
			legacyFormat,
		});
	});
});
