import { TurboDocx } from '../../../TurboDocx.node';
import { makeExecuteCtx, okResponse } from '../../../__tests__/helpers';
import { quoteFields, quoteOperations } from '../Quote.description';

/**
 * POST /v1/quotes/:id/accept marks a quote that is signed but still Sent as accepted. The API
 * answers 409 QUOTE_ALREADY_ACCEPTED when it already is and 400 QUOTE_NOT_SIGNED when the
 * signature is not complete; the node error carries the API's message and code.
 */
describe('Quote → Mark as Accepted', () => {
	it('posts to /accept with an empty body and returns the accepted quote with the new fields', async () => {
		const capture: { url?: string; method?: string; body?: unknown } = {};
		const http = jest.fn(
			async (_cred: string, opts: { url?: string; method?: string; body?: unknown }) => {
				Object.assign(capture, opts);
				return okResponse({
					data: {
						result: {
							id: 'q-1',
							status: 'accepted',
							signatureStatus: 'completed',
							acceptedAt: '2026-12-01T10:00:00.000Z',
							acceptedAfterExpiry: true,
							acceptedBy: 'u-1',
						},
					},
				});
			},
		);
		const ctx = makeExecuteCtx({
			itemCount: 1,
			params: { resource: 'quote', operation: 'markAsAccepted', quoteId: 'q-1' },
			http,
		});

		const [items] = await TurboDocx.prototype.execute.call(ctx);

		expect(capture.method).toBe('POST');
		expect(capture.url).toMatch(/\/v1\/quotes\/q-1\/accept$/);
		expect(capture.body).toEqual({});
		expect(items[0].json).toMatchObject({
			status: 'accepted',
			signatureStatus: 'completed',
			acceptedAfterExpiry: true,
			acceptedBy: 'u-1',
		});
	});

	it('surfaces the API reason and code when the quote is already accepted', async () => {
		const http = jest.fn().mockRejectedValue(
			Object.assign(new Error('This quote is already accepted.'), {
				httpCode: '409',
				description: 'QUOTE_ALREADY_ACCEPTED',
			}),
		);
		const ctx = makeExecuteCtx({
			itemCount: 1,
			params: { resource: 'quote', operation: 'markAsAccepted', quoteId: 'q-1' },
			http,
		});

		await expect(TurboDocx.prototype.execute.call(ctx)).rejects.toThrow(/already accepted/);
	});

	it('is listed in the operation picker and takes the Quote ID', () => {
		const operation = quoteOperations.find(o => o.name === 'operation');
		const values = (operation?.options as { value: string }[]).map(o => o.value);
		expect(values).toContain('markAsAccepted');

		const quoteId = quoteFields.find(f => f.name === 'quoteId');
		expect(quoteId?.displayOptions?.show?.operation).toContain('markAsAccepted');
	});
});
