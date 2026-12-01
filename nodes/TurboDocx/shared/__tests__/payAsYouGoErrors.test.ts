import { buildApiError } from '../GenericFunctions';

/**
 * Pay-as-you-go refusals, as the API returns them. A workflow branches on `code` (IF node) and
 * `statusCode` with "Continue On Fail", so both must reach the output unchanged.
 */
describe('pay-as-you-go and plan-limit refusals', () => {
	it('reports a reached spend cap as SpendCapReached (402)', () => {
		const body = {
			message:
				'This organization reached its monthly spend cap for pay-as-you-go documents. An admin can raise it in Billing and usage.',
			type: 'SpendCapReached',
			error:
				'This organization reached its monthly spend cap for pay-as-you-go documents. An admin can raise it in Billing and usage.',
			code: 'SpendCapReached',
			data: { capCents: 1000, projectedCents: 1020 },
		};

		const parts = buildApiError(body, 402);

		expect(parts.code).toBe('SpendCapReached');
		expect(parts.statusCode).toBe(402);
		expect(parts.message).toContain('reached its monthly spend cap');
		expect(parts.message).toContain('[SpendCapReached]');
	});

	it("reports an API key's monthly cap as SignatureLimitExceeded (402)", () => {
		const body = {
			message:
				'This API key has reached its monthly limit of 60 signatures. An admin can turn on pay-as-you-go in Billing and usage to keep sending, or send from the app.',
			type: 'SignatureLimitExceeded',
			code: 'SignatureLimitExceeded',
			data: { limitType: 'api_key', cap: 60, used: 60 },
			limitType: 'api_key',
		};

		const parts = buildApiError(body, 402);

		expect(parts.code).toBe('SignatureLimitExceeded');
		expect(parts.statusCode).toBe(402);
		expect(parts.message).toContain('monthly limit of 60 signatures');
	});

	it('reports the plan limit on generated documents as InsufficientnumGeneratedDeliverables (400)', () => {
		const body = {
			message: 'You have approached the limit of Deliverables for your plan.',
			type: 'InsufficientnumGeneratedDeliverables',
			data: {
				explanation: 'Please upgrade your subscription to add additional Deliverables.',
				context: '',
			},
		};

		const parts = buildApiError(body, 400);

		expect(parts.code).toBe('InsufficientnumGeneratedDeliverables');
		expect(parts.statusCode).toBe(400);
		expect(parts.message).toContain('limit of Deliverables for your plan');
	});
});
