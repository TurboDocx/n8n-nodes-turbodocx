import { INodeProperties } from 'n8n-workflow';
import { duplicateFieldsCollection, sortCollection } from '../../shared/turboQuoteOptions';

const QUOTE = ['quote'];
const LINE_ITEM = ['quoteLineItem'];
const NUMBER_CONFIG = ['quoteNumberConfig'];

const CURRENCY_OPTIONS = [
	{ name: 'AUD', value: 'AUD' },
	{ name: 'CAD', value: 'CAD' },
	{ name: 'EUR', value: 'EUR' },
	{ name: 'GBP', value: 'GBP' },
	{ name: 'INR', value: 'INR' },
	{ name: 'USD', value: 'USD' },
];

const RENEWAL_OPTIONS = [
	{ name: 'Annually', value: 'annually' },
	{ name: 'Monthly', value: 'monthly' },
	{ name: 'Quarterly', value: 'quarterly' },
	{ name: 'Weekly', value: 'weekly' },
];

/** The list's status filter: the stored statuses plus "Expired" (not a stored status). */
const LIST_STATUS_OPTIONS = [
	{ name: 'Accepted', value: 'accepted' },
	{ name: 'Declined', value: 'declined' },
	{ name: 'Draft', value: 'draft' },
	{ name: 'Expired', value: 'expired' },
	{ name: 'Sent', value: 'sent' },
	{ name: 'Voided', value: 'voided' },
];

const BILLING_FREQUENCY_OPTIONS = [
	{ name: 'Annual', value: 'annual' },
	{ name: 'Monthly', value: 'monthly' },
	{ name: 'One-Time', value: 'one-time' },
	{ name: 'Quarterly', value: 'quarterly' },
];

const DISCOUNT_TYPE_OPTIONS = [
	{ name: 'Amount', value: 'amount' },
	{ name: 'Percent', value: 'percent' },
];

const LINE_ITEM_TYPE_OPTIONS = [
	{ name: 'Bundle', value: 'bundle' },
	{ name: 'Product', value: 'product' },
];

// ===================================================================
// Quote — Operations
// ===================================================================

export const quoteOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: QUOTE,
			},
		},
		options: [
			{
				name: 'Apply Price Book',
				value: 'applyPriceBook',
				description: 'Apply a price book to all line items on a quote',
				action: 'Apply a price book to a quote',
			},
			{
				name: 'Create',
				value: 'create',
				description: 'Create a new quote',
				action: 'Create a quote',
			},
			{
				name: 'Create and Send',
				value: 'createAndSend',
				description: 'Create a quote, add line items and bundles, then send it in one operation',
				action: 'Create and send a quote',
			},
			{
				name: 'Decline',
				value: 'decline',
				description: 'Decline a quote (reason required once sent, optional for a draft)',
				action: 'Decline a quote',
			},
			{
				name: 'Delete',
				value: 'delete',
				description: 'Delete a quote. A sent quote is refused (void it instead), and so is an accepted one.',
				action: 'Delete a quote',
			},
			{
				name: 'Download PDF',
				value: 'downloadPdf',
				description: 'Download the quote as a PDF binary',
				action: 'Download a quote PDF',
			},
			{
				name: 'Duplicate',
				value: 'duplicate',
				description: 'Duplicate an existing quote',
				action: 'Duplicate a quote',
			},
			{
				name: 'Get',
				value: 'get',
				description: 'Get a single quote',
				action: 'Get a quote',
			},
			{
				name: 'Get Creators',
				value: 'listCreators',
				description: "List the people and API keys who created the organization's quotes (IDs for the Created By filter)",
				action: 'Get quote creators',
			},
			{
				name: 'Get Many',
				value: 'list',
				description: 'List quotes with filters and pagination',
				action: 'Get many quotes',
			},
			{
				name: 'Get Summary',
				value: 'getSummary',
				description: "Get the quote list's summary cards (pipeline, win rate, monthly recurring) for a set of filters: amounts in the summary currency, counts across every currency",
				action: 'Get the quote summary',
			},
			{
				name: 'Handle Expired',
				value: 'handleExpired',
				description: 'Resolve an expired sent quote by voiding or declining it',
				action: 'Handle an expired quote',
			},
			{
				name: 'Mark as Accepted',
				value: 'markAsAccepted',
				description: 'Mark a signed quote that is still Sent as accepted. Refused when it is already accepted or its signature is not complete.',
				action: 'Mark a quote as accepted',
			},
			{
				name: 'Remove Price Book',
				value: 'removePriceBook',
				description: 'Remove the applied price book from a quote',
				action: 'Remove a price book from a quote',
			},
			{
				name: 'Send',
				value: 'send',
				description: 'Send a quote to its contact',
				action: 'Send a quote',
			},
			{
				name: 'Send With Deliverable',
				value: 'sendWithDeliverable',
				description: 'Send a quote merged with a generated deliverable document',
				action: 'Send a quote with a deliverable',
			},
			{
				name: 'Update',
				value: 'update',
				description: 'Update an existing quote',
				action: 'Update a quote',
			},
			{
				name: 'Void',
				value: 'void',
				description: 'Void a quote with a reason',
				action: 'Void a quote',
			},
		],
		default: 'create',
	},
];

// ===================================================================
// Quote — Fields
// ===================================================================

const quoteIdField: INodeProperties = {
	displayName: 'Quote ID',
	name: 'quoteId',
	type: 'string',
	required: true,
	default: '',
	description: 'UUID of the quote',
	displayOptions: {
		show: {
			resource: QUOTE,
			operation: [
				'get',
				'update',
				'delete',
				'duplicate',
				'applyPriceBook',
				'removePriceBook',
				'downloadPdf',
				'send',
				'sendWithDeliverable',
				'decline',
				'void',
				'handleExpired',
				'markAsAccepted',
			],
		},
	},
};

export const quoteFields: INodeProperties[] = [
	quoteIdField,

	// ===============================
	// Create
	// ===============================
	{
		displayName: 'Name',
		name: 'name',
		type: 'string',
		required: true,
		default: '',
		description: 'Name of the quote',
		displayOptions: {
			show: { resource: QUOTE, operation: ['create'] },
		},
	},
	{
		displayName: 'Company ID',
		name: 'companyId',
		type: 'string',
		required: true,
		default: '',
		description: 'UUID of the company the quote is for',
		displayOptions: {
			show: { resource: QUOTE, operation: ['create'] },
		},
	},
	{
		displayName: 'Contact ID',
		name: 'contactId',
		type: 'string',
		required: true,
		default: '',
		description: 'UUID of the contact the quote is addressed to',
		displayOptions: {
			show: { resource: QUOTE, operation: ['create'] },
		},
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: {
			show: { resource: QUOTE, operation: ['create'] },
		},
		options: [
			{
				displayName: 'Currency',
				name: 'currency',
				type: 'options',
				options: CURRENCY_OPTIONS,
				default: 'USD',
				description: 'Currency for the quote',
			},
			{
				displayName: 'Price Book ID',
				name: 'priceBookId',
				type: 'string',
				default: '',
				description: 'UUID of the price book to apply',
			},
			{
				displayName: 'Renewal Period',
				name: 'renewalPeriod',
				type: 'options',
				options: RENEWAL_OPTIONS,
				default: 'monthly',
				description:
					'Renewal period for an auto-renewal quote. Only valid when Term Days is -1; any other term is rejected.',
			},
			{
				displayName: 'Tax Rate',
				name: 'taxRate',
				type: 'number',
				default: 0,
				description: 'Tax rate applied to the quote (percentage)',
			},
			{
				displayName: 'Term Days',
				name: 'termDays',
				type: 'number',
				typeOptions: { minValue: -1 },
				default: 30,
				description:
					'Days the quote terms cover. Use -1 for an auto-renewal term, which requires a Renewal Period (the Renewal Period is not accepted for any other value).',
			},
			{
				displayName: 'Valid Until',
				name: 'validUntil',
				type: 'dateTime',
				default: '',
				description: 'Date until which the quote is valid',
			},
		],
	},

	// ===============================
	// Update
	// ===============================
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: {
			show: { resource: QUOTE, operation: ['update'] },
		},
		options: [
			{
				displayName: 'Clear Price Book',
				name: 'clearPriceBook',
				type: 'boolean',
				default: false,
				description: 'Whether to clear the applied price book (sends null)',
			},
			{
				displayName: 'Clear Renewal Period',
				name: 'clearRenewalPeriod',
				type: 'boolean',
				default: false,
				description: 'Whether to clear the renewal period (sends null)',
			},
			{
				displayName: 'Clear Tax Rate',
				name: 'clearTaxRate',
				type: 'boolean',
				default: false,
				description: 'Whether to clear the tax rate (sends null)',
			},
			{
				displayName: 'Clear Valid Until',
				name: 'clearValidUntil',
				type: 'boolean',
				default: false,
				description: 'Whether to clear the valid-until date (sends null)',
			},
			{
				displayName: 'Company ID',
				name: 'companyId',
				type: 'string',
				default: '',
				description: 'UUID of the company the quote is for',
			},
			{
				displayName: 'Contact ID',
				name: 'contactId',
				type: 'string',
				default: '',
				description: 'UUID of the contact the quote is addressed to',
			},
			{
				displayName: 'Currency',
				name: 'currency',
				type: 'options',
				options: CURRENCY_OPTIONS,
				default: 'USD',
				description: 'Currency for the quote',
			},
			{
				displayName: 'Name',
				name: 'name',
				type: 'string',
				default: '',
				description: 'Name of the quote',
			},
			{
				displayName: 'Price Book ID',
				name: 'priceBookId',
				type: 'string',
				default: '',
				description: 'UUID of the price book to apply',
			},
			{
				displayName: 'Renewal Period',
				name: 'renewalPeriod',
				type: 'options',
				options: RENEWAL_OPTIONS,
				default: 'monthly',
				description:
					'Renewal period for an auto-renewal quote. Only valid when Term Days is -1; any other term is rejected.',
			},
			{
				displayName: 'Tax Rate',
				name: 'taxRate',
				type: 'number',
				default: 0,
				description: 'Tax rate applied to the quote (percentage)',
			},
			{
				displayName: 'Term Days',
				name: 'termDays',
				type: 'number',
				typeOptions: { minValue: -1 },
				default: 30,
				description:
					'Days the quote terms cover. Use -1 for an auto-renewal term, which requires a Renewal Period (the Renewal Period is not accepted for any other value).',
			},
			{
				displayName: 'Valid Until',
				name: 'validUntil',
				type: 'dateTime',
				default: '',
				description: 'Date until which the quote is valid',
			},
		],
	},

	// ===============================
	// Get Many (list)
	// ===============================
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		description: 'Whether to return all results or only up to a given limit',
		displayOptions: {
			show: { resource: QUOTE, operation: ['list'] },
		},
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		typeOptions: { minValue: 1, maxValue: 100 },
		default: 50,
		description: 'Max number of results to return',
		displayOptions: {
			show: { resource: QUOTE, operation: ['list'], returnAll: [false] },
		},
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: {
			show: { resource: QUOTE, operation: ['list', 'getSummary'] },
		},
		options: [
			{
				displayName: 'Company ID',
				name: 'companyId',
				type: 'string',
				default: '',
				description: 'Filter quotes by company UUID',
			},
			{
				displayName: 'Company IDs',
				name: 'companyIds',
				type: 'string',
				default: '',
				description: 'Comma-separated list of company UUIDs; quotes for any of them',
			},
			{
				displayName: 'Contact ID',
				name: 'contactId',
				type: 'string',
				default: '',
				description: 'Filter quotes by contact UUID',
			},
			{
				displayName: 'Created By',
				name: 'createdBy',
				type: 'string',
				default: '',
				description:
					'Comma-separated list of user IDs (from Get Creators); quotes created by any of them',
			},
			{
				displayName: 'Created by API Keys',
				name: 'createdByApiKeys',
				type: 'boolean',
				default: false,
				description: 'Whether to include quotes created by any API key (combined with Created By)',
			},
			{
				displayName: 'Currencies',
				name: 'currencies',
				type: 'multiOptions',
				options: CURRENCY_OPTIONS,
				default: [],
				description: 'Quotes in any of these currencies',
			},
			{
				displayName: 'Currency',
				name: 'currency',
				type: 'options',
				options: CURRENCY_OPTIONS,
				default: 'USD',
				description: 'Filter quotes by currency',
			},
			{
				displayName: 'Search Query',
				name: 'query',
				type: 'string',
				default: '',
				description:
					'Filter quotes by quote number, name, company name, contact name or contact email',
			},
			{
				displayName: 'Statuses',
				name: 'statuses',
				type: 'multiOptions',
				options: LIST_STATUS_OPTIONS,
				default: [],
				description:
					'Filter quotes by one or more statuses. Expired = a draft or sent quote past its Valid Until day (UTC), or whose signature expired. Ignored by Get Summary.',
			},
			{
				displayName: 'Summary Currency',
				name: 'summaryCurrency',
				type: 'options',
				options: CURRENCY_OPTIONS,
				default: 'USD',
				description:
					'Currency of the summary amounts (default: the one filtered currency, else USD); counts and the win rate cover every currency. Get Many returns it as `summary` on the list; Get Summary returns it alone.',
			},
			{
				displayName: 'Valid Until From',
				name: 'validUntilFrom',
				type: 'dateTime',
				default: '',
				description: 'Quotes valid until this day or later',
			},
			{
				displayName: 'Valid Until To',
				name: 'validUntilTo',
				type: 'dateTime',
				default: '',
				description: 'Quotes valid until this day or earlier',
			},
			{
				displayName: 'Valid Until Window',
				name: 'validUntilWindow',
				type: 'options',
				options: [
					{ name: 'Past', value: 'past' },
					{ name: 'This Month', value: 'thisMonth' },
					{ name: 'This Week (Next 7 Days)', value: 'thisWeek' },
				],
				default: 'thisWeek',
				description: 'Quotes whose Valid Until falls in this window (UTC days)',
			},
		],
	},

	// ===============================
	// Send / Send With Deliverable shared
	// ===============================
	{
		displayName: 'Deliverable ID',
		name: 'deliverableId',
		type: 'string',
		required: true,
		default: '',
		description: 'UUID of the deliverable to merge with the quote',
		displayOptions: {
			show: { resource: QUOTE, operation: ['sendWithDeliverable'] },
		},
	},
	{
		displayName: 'Merge Position',
		name: 'mergePosition',
		type: 'options',
		options: [
			{ name: 'Beginning', value: 'beginning' },
			{ name: 'End', value: 'end' },
		],
		default: 'end',
		description: 'Where to merge the deliverable relative to the quote',
		displayOptions: {
			show: { resource: QUOTE, operation: ['sendWithDeliverable'] },
		},
	},
	{
		displayName: 'Send Options',
		name: 'sendOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: { resource: QUOTE, operation: ['send'] },
		},
		options: [
			{
				displayName: 'CC Emails',
				name: 'ccEmails',
				type: 'string',
				default: '',
				placeholder: 'a@example.com, b@example.com',
				description: 'Comma-separated list of email addresses to CC',
			},
			{
				displayName: 'Valid Until',
				name: 'validUntil',
				type: 'dateTime',
				default: '',
				description: 'Override the quote validity date when sending',
			},
		],
	},
	{
		displayName: 'Send Options',
		name: 'sendWithDeliverableOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: { resource: QUOTE, operation: ['sendWithDeliverable'] },
		},
		options: [
			{
				displayName: 'CC Emails',
				name: 'ccEmails',
				type: 'string',
				default: '',
				placeholder: 'a@example.com, b@example.com',
				description: 'Comma-separated list of email addresses to CC',
			},
		],
	},

	// ===============================
	// Send / Send With Deliverable / Create and Send - Reminder & Expiration Schedule
	// ===============================
	// Per-quote reminder/expiration overrides sent with the quote (Create and Send ends in the same
	// send, so it carries the schedule too). Each option is optional: leave it out and that setting
	// inherits your organization's default. NOTE the quote-specific constraint: expiry is pinned to
	// the quote's Valid Until, so Expire After is ignored when expiration is on (Enable Expiration
	// still applies per quote). The reminder/warning cadence applies and must fit inside Valid
	// Until, or the backend rejects the send with a 400.
	{
		displayName: 'Reminder & Expiration Schedule',
		name: 'signatureSchedule',
		type: 'collection',
		placeholder: 'Add Schedule Option',
		default: {},
		displayOptions: {
			show: {
				resource: QUOTE,
				operation: ['send', 'sendWithDeliverable', 'createAndSend'],
			},
		},
		options: [
			{
				displayName: 'Enable Expiration',
				name: 'expirationEnabled',
				type: 'boolean',
				default: false,
				description:
					'Whether the quote should expire automatically. Expiry is pinned to the quote\'s Valid Until, so Expire After is ignored while this is on. Leave this option out to inherit your organization\'s default expiration policy.',
			},
			{
				displayName: 'Enable Reminders',
				name: 'remindersEnabled',
				type: 'boolean',
				default: false,
				description:
					'Whether to send automatic reminder emails to the quote recipient. Leave this option out to inherit your organization\'s default reminder schedule.',
			},
			{
				displayName: 'Expiration Warning',
				name: 'expirationWarningValue',
				type: 'number',
				typeOptions: { minValue: 0 },
				default: 0,
				displayOptions: { show: { expirationEnabled: [true] } },
				description:
					'How long before expiry to send a warning email (measured in Expiration Warning Unit). Must fit inside the quote\'s Valid Until. Set to 0 to never send a warning. Remove this option to inherit the organization default.',
			},
			{
				displayName: 'Expiration Warning Interval',
				name: 'expirationWarningIntervalValue',
				type: 'number',
				typeOptions: { minValue: 1 },
				default: 1,
				displayOptions: { show: { expirationEnabled: [true] } },
				description:
					'How often to repeat the expiration warning (measured in Expiration Warning Interval Unit). Remove this option to inherit the organization default.',
			},
			{
				displayName: 'Expiration Warning Interval Unit',
				name: 'expirationWarningIntervalUnit',
				type: 'options',
				options: [
					{ name: 'Hours', value: 'hours' },
					{ name: 'Days', value: 'days' },
				],
				default: 'days',
				displayOptions: { show: { expirationEnabled: [true] } },
				description: 'Time unit for the Expiration Warning Interval value',
			},
			{
				displayName: 'Expiration Warning Unit',
				name: 'expirationWarningUnit',
				type: 'options',
				options: [
					{ name: 'Hours', value: 'hours' },
					{ name: 'Days', value: 'days' },
				],
				default: 'days',
				displayOptions: { show: { expirationEnabled: [true] } },
				description: 'Time unit for the Expiration Warning value',
			},
			{
				displayName: 'Expire After',
				name: 'expireAfterValue',
				type: 'number',
				typeOptions: { minValue: 1 },
				default: 1,
				displayOptions: { show: { expirationEnabled: [true] } },
				description:
					'Ignored for quotes — expiry is pinned to the quote\'s Valid Until. Kept for parity with the signature schedule; set Valid Until on the quote instead.',
			},
			{
				displayName: 'Expire After Unit',
				name: 'expireAfterUnit',
				type: 'options',
				options: [
					{ name: 'Hours', value: 'hours' },
					{ name: 'Days', value: 'days' },
				],
				default: 'days',
				displayOptions: { show: { expirationEnabled: [true] } },
				description: 'Time unit for the Expire After value (ignored for quotes)',
			},
			{
				displayName: 'Max Reminders',
				name: 'maxReminders',
				type: 'number',
				typeOptions: { minValue: -1, maxValue: 50 },
				default: -1,
				displayOptions: { show: { remindersEnabled: [true] } },
				description:
					'Maximum number of automatic reminders to send. Use -1 for unlimited, 0 to send none, up to a maximum of 50.',
			},
			{
				displayName: 'Reminder Delay',
				name: 'reminderDelayValue',
				type: 'number',
				typeOptions: { minValue: 1 },
				default: 1,
				displayOptions: { show: { remindersEnabled: [true] } },
				description:
					'How long after sending before the first reminder goes out (measured in Reminder Delay Unit). Must fit inside the quote\'s Valid Until. Remove this option to inherit the organization default.',
			},
			{
				displayName: 'Reminder Delay Unit',
				name: 'reminderDelayUnit',
				type: 'options',
				options: [
					{ name: 'Hours', value: 'hours' },
					{ name: 'Days', value: 'days' },
				],
				default: 'days',
				displayOptions: { show: { remindersEnabled: [true] } },
				description: 'Time unit for the Reminder Delay value',
			},
			{
				displayName: 'Reminder Interval',
				name: 'reminderIntervalValue',
				type: 'number',
				typeOptions: { minValue: 1 },
				default: 1,
				displayOptions: { show: { remindersEnabled: [true] } },
				description:
					'How often to repeat reminders after the first one (measured in Reminder Interval Unit). Must fit inside the quote\'s Valid Until. Remove this option to inherit the organization default.',
			},
			{
				displayName: 'Reminder Interval Unit',
				name: 'reminderIntervalUnit',
				type: 'options',
				options: [
					{ name: 'Hours', value: 'hours' },
					{ name: 'Days', value: 'days' },
				],
				default: 'days',
				displayOptions: { show: { remindersEnabled: [true] } },
				description: 'Time unit for the Reminder Interval value',
			},
		],
	},

	// ===============================
	// Decline — reason (sent quotes only: a draft has nowhere to store one)
	// ===============================
	{
		displayName: 'Reason',
		name: 'reason',
		type: 'string',
		default: '',
		typeOptions: { rows: 2 },
		description:
			'Why the quote was declined. Required once a quote has been sent. Leave empty for a draft — the reason is stored on the quote\'s signature document, which a draft does not have, so a reason given here is not recorded.',
		displayOptions: {
			show: { resource: QUOTE, operation: ['decline'] },
		},
	},

	// ===============================
	// Void — reason (always required)
	// ===============================
	{
		displayName: 'Reason',
		name: 'voidReason',
		type: 'string',
		required: true,
		default: '',
		typeOptions: { rows: 2 },
		description: 'Reason for voiding the quote',
		displayOptions: {
			show: { resource: QUOTE, operation: ['void'] },
		},
	},

	// ===============================
	// Handle Expired
	// ===============================
	{
		displayName: 'Action',
		name: 'expiredAction',
		type: 'options',
		options: [
			{ name: 'Decline', value: 'decline' },
			{ name: 'Void', value: 'void' },
		],
		default: 'void',
		description: 'How to resolve the expired quote',
		displayOptions: {
			show: { resource: QUOTE, operation: ['handleExpired'] },
		},
	},
	{
		displayName: 'Reason',
		name: 'expiredReason',
		type: 'string',
		required: true,
		default: '',
		typeOptions: { rows: 2 },
		description: 'Reason for resolving the expired quote',
		displayOptions: {
			show: { resource: QUOTE, operation: ['handleExpired'] },
		},
	},
	{
		displayName: 'New Valid Until',
		name: 'newValidUntil',
		type: 'dateTime',
		required: true,
		default: '',
		description: 'New validity date to set on the quote',
		displayOptions: {
			show: { resource: QUOTE, operation: ['handleExpired'] },
		},
	},

	// ===============================
	// Apply Price Book
	// ===============================
	{
		displayName: 'Price Book ID',
		name: 'priceBookId',
		type: 'string',
		required: true,
		default: '',
		description: 'UUID of the price book to apply to the quote',
		displayOptions: {
			show: { resource: QUOTE, operation: ['applyPriceBook'] },
		},
	},

	// ===============================
	// Create and Send
	// ===============================
	{
		displayName: 'Name',
		name: 'name',
		type: 'string',
		required: true,
		default: '',
		description: 'Name of the quote',
		displayOptions: {
			show: { resource: QUOTE, operation: ['createAndSend'] },
		},
	},
	{
		displayName: 'Company ID',
		name: 'companyId',
		type: 'string',
		required: true,
		default: '',
		description: 'UUID of the company the quote is for',
		displayOptions: {
			show: { resource: QUOTE, operation: ['createAndSend'] },
		},
	},
	{
		displayName: 'Contact ID',
		name: 'contactId',
		type: 'string',
		required: true,
		default: '',
		description: 'UUID of the contact the quote is addressed to',
		displayOptions: {
			show: { resource: QUOTE, operation: ['createAndSend'] },
		},
	},
	{
		displayName: 'Line Items',
		name: 'items',
		type: 'json',
		default: '[]',
		description:
			'JSON array of product line items to add. Each item: productId, productName, unitPrice, billingFrequency (monthly/quarterly/annual/one-time), optional quantity/discountPercent/discountType/discountAmount.',
		placeholder:
			'[{"productId":null,"productName":"Setup Fee","unitPrice":500,"billingFrequency":"one-time","quantity":1}]',
		hint: 'Example: [{"productId":null,"productName":"License","unitPrice":99,"billingFrequency":"monthly","quantity":10}]',
		displayOptions: {
			show: { resource: QUOTE, operation: ['createAndSend'] },
		},
	},
	{
		displayName: 'Bundle Items',
		name: 'bundleItems',
		type: 'json',
		default: '[]',
		description:
			'JSON array of bundle line items to add. Each item: bundleId, bundleName, optional quantity/discountPercent/discountType/discountAmount/showItemsToEndUser.',
		placeholder: '[{"bundleId":"<uuid>","bundleName":"Starter Bundle","quantity":1}]',
		hint: 'Example: [{"bundleId":"abc-123","bundleName":"Pro Bundle","quantity":2,"showItemsToEndUser":true}]',
		displayOptions: {
			show: { resource: QUOTE, operation: ['createAndSend'] },
		},
	},
	{
		displayName: 'Additional Fields',
		name: 'createAndSendFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: {
			show: { resource: QUOTE, operation: ['createAndSend'] },
		},
		options: [
			{
				displayName: 'CC Emails',
				name: 'ccEmails',
				type: 'string',
				default: '',
				placeholder: 'a@example.com, b@example.com',
				description: 'Comma-separated list of email addresses to CC when sending',
			},
			{
				displayName: 'Currency',
				name: 'currency',
				type: 'options',
				options: CURRENCY_OPTIONS,
				default: 'USD',
				description: 'Currency for the quote',
			},
			{
				displayName: 'Price Book ID',
				name: 'priceBookId',
				type: 'string',
				default: '',
				description: 'UUID of the price book to apply',
			},
			{
				displayName: 'Renewal Period',
				name: 'renewalPeriod',
				type: 'options',
				options: RENEWAL_OPTIONS,
				default: 'monthly',
				description:
					'Renewal period for an auto-renewal quote. Only valid when Term Days is -1; any other term is rejected.',
			},
			{
				displayName: 'Send Valid Until',
				name: 'sendValidUntil',
				type: 'dateTime',
				default: '',
				description: 'Override the quote validity date when sending',
			},
			{
				displayName: 'Tax Rate',
				name: 'taxRate',
				type: 'number',
				default: 0,
				description: 'Tax rate applied to the quote (percentage)',
			},
			{
				displayName: 'Term Days',
				name: 'termDays',
				type: 'number',
				typeOptions: { minValue: -1 },
				default: 30,
				description:
					'Days the quote terms cover. Use -1 for an auto-renewal term, which requires a Renewal Period (the Renewal Period is not accepted for any other value).',
			},
			{
				displayName: 'Valid Until',
				name: 'validUntil',
				type: 'dateTime',
				default: '',
				description: 'Date until which the quote is valid',
			},
		],
	},
	sortCollection(
		QUOTE,
		['list'],
		[
			{ name: 'Created', value: 'createdOn' },
			{ name: 'Quote Number', value: 'quoteNumber' },
			{ name: 'Total', value: 'total' },
			{ name: 'Updated', value: 'updatedOn' },
			{ name: 'Valid Until', value: 'validUntil' },
		],
		'newest created first',
	),
	duplicateFieldsCollection(QUOTE),
];

// ===================================================================
// Quote Line Item — Operations
// ===================================================================

export const quoteLineItemOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: LINE_ITEM,
			},
		},
		options: [
			{
				name: 'Add',
				value: 'add',
				description: 'Add one or more product line items to a quote',
				action: 'Add line items to a quote',
			},
			{
				name: 'Add Bundle',
				value: 'addBundle',
				description: 'Add one or more bundle line items to a quote',
				action: 'Add bundle line items to a quote',
			},
			{
				name: 'Add Images',
				value: 'addImages',
				description: 'Add images to a custom line item (up to three, PNG or JPEG, draft quotes only)',
				action: 'Add images to a line item',
			},
			{
				name: 'Get Images',
				value: 'getImages',
				description: "Get a custom line item's images, in order",
				action: 'Get images of a line item',
			},
			{
				name: 'Get Many',
				value: 'list',
				description: 'List line items on a quote',
				action: 'Get many line items',
			},
			{
				name: 'Get Quote Images',
				value: 'getQuoteImages',
				description: "Get every custom line item's images on a quote, keyed by line item ID",
				action: 'Get the line item images of a quote',
			},
			{
				name: 'Remove',
				value: 'remove',
				description: 'Remove a line item from a quote',
				action: 'Remove a line item',
			},
			{
				name: 'Remove Image',
				value: 'removeImage',
				description: 'Remove one image from a custom line item',
				action: 'Remove an image from a line item',
			},
			{
				name: 'Reorder Images',
				value: 'reorderImages',
				description: "Set the order of a custom line item's images",
				action: 'Reorder the images of a line item',
			},
			{
				name: 'Update',
				value: 'update',
				description: 'Update a line item on a quote',
				action: 'Update a line item',
			},
		],
		default: 'list',
	},
];

// ===================================================================
// Quote Line Item — Fields
// ===================================================================

const lineItemQuoteIdField: INodeProperties = {
	displayName: 'Quote ID',
	name: 'quoteId',
	type: 'string',
	required: true,
	default: '',
	description: 'UUID of the quote the line items belong to',
	displayOptions: {
		show: {
			resource: LINE_ITEM,
			operation: [
				'list',
				'add',
				'addBundle',
				'update',
				'remove',
				'addImages',
				'getImages',
				'getQuoteImages',
				'removeImage',
				'reorderImages',
			],
		},
	},
};

const lineItemIdField: INodeProperties = {
	displayName: 'Line Item ID',
	name: 'itemId',
	type: 'string',
	required: true,
	default: '',
	description: 'UUID of the line item',
	displayOptions: {
		show: {
			resource: LINE_ITEM,
			operation: ['update', 'remove', 'addImages', 'getImages', 'removeImage', 'reorderImages'],
		},
	},
};

export const quoteLineItemFields: INodeProperties[] = [
	lineItemQuoteIdField,
	lineItemIdField,

	// ===============================
	// Custom line item images
	// ===============================
	{
		displayName: 'Image Binary Property',
		name: 'imageBinaryProperty',
		type: 'string',
		required: true,
		default: 'data',
		description:
			'Comma-separated list of input binary property names to upload as images (e.g. "data" or "image0,image1"). Up to three per line item, PNG or JPEG, 2 MB each.',
		placeholder: 'data',
		displayOptions: {
			show: { resource: LINE_ITEM, operation: ['addImages'] },
		},
	},
	{
		displayName: 'Image IDs',
		name: 'imageIds',
		type: 'string',
		required: true,
		default: '',
		description: "Comma-separated list of the line item's image IDs, first to last",
		placeholder: 'img-uuid-2,img-uuid-1',
		displayOptions: {
			show: { resource: LINE_ITEM, operation: ['reorderImages'] },
		},
	},
	{
		displayName: 'Image ID',
		name: 'imageId',
		type: 'string',
		required: true,
		default: '',
		description: 'UUID of the image to remove',
		displayOptions: {
			show: { resource: LINE_ITEM, operation: ['removeImage'] },
		},
	},

	// ===============================
	// Add (products)
	// ===============================
	{
		displayName: 'Items',
		name: 'items',
		type: 'json',
		required: true,
		default: '[]',
		description:
			'JSON array of product line items. Each item: productId (or null), productName, unitPrice, billingFrequency (monthly/quarterly/annual/one-time), optional quantity/discountPercent/discountType/discountAmount/categoryId/categoryName/cost/productSku/productDescription. An array is always sent, even for one item.',
		placeholder:
			'[{"productId":null,"productName":"Setup Fee","unitPrice":500,"billingFrequency":"one-time","quantity":1}]',
		hint: 'Example: [{"productId":null,"productName":"License","unitPrice":99,"billingFrequency":"monthly","quantity":10,"discountPercent":5}]',
		displayOptions: {
			show: { resource: LINE_ITEM, operation: ['add'] },
		},
	},

	// ===============================
	// Add Bundle
	// ===============================
	{
		displayName: 'Items',
		name: 'bundleItemsJson',
		type: 'json',
		required: true,
		default: '[]',
		description:
			'JSON array of bundle line items. Each item: bundleId, bundleName, optional quantity/discountPercent/discountType/discountAmount/bundleDescription/showItemsToEndUser. An array is always sent, even for one item.',
		placeholder: '[{"bundleId":"<uuid>","bundleName":"Starter Bundle","quantity":1}]',
		hint: 'Example: [{"bundleId":"abc-123","bundleName":"Pro Bundle","quantity":2,"showItemsToEndUser":true}]',
		displayOptions: {
			show: { resource: LINE_ITEM, operation: ['addBundle'] },
		},
	},

	// ===============================
	// Get Many (list)
	// ===============================
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		description: 'Whether to return all results or only up to a given limit',
		displayOptions: {
			show: { resource: LINE_ITEM, operation: ['list'] },
		},
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		typeOptions: { minValue: 1, maxValue: 100 },
		default: 50,
		description: 'Max number of results to return',
		displayOptions: {
			show: { resource: LINE_ITEM, operation: ['list'], returnAll: [false] },
		},
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: {
			show: { resource: LINE_ITEM, operation: ['list'] },
		},
		options: [
			{
				displayName: 'Billing Frequency',
				name: 'billingFrequency',
				type: 'options',
				options: BILLING_FREQUENCY_OPTIONS,
				default: 'monthly',
				description: 'Filter line items by billing frequency',
			},
			{
				displayName: 'Line Item Type',
				name: 'lineItemType',
				type: 'options',
				options: LINE_ITEM_TYPE_OPTIONS,
				default: 'product',
				description: 'Filter by line item type',
			},
			{
				displayName: 'Parent Line Item ID',
				name: 'parentLineItemId',
				type: 'string',
				default: '',
				description: 'Filter to child line items of a given parent UUID',
			},
		],
	},

	// ===============================
	// Update
	// ===============================
	{
		displayName: 'Update Fields',
		name: 'updateFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: {
			show: { resource: LINE_ITEM, operation: ['update'] },
		},
		options: [
			{
				displayName: 'Billing Frequency',
				name: 'billingFrequency',
				type: 'options',
				options: BILLING_FREQUENCY_OPTIONS,
				default: 'monthly',
				description: 'Billing frequency of the line item',
			},
			{
				displayName: 'Category ID',
				name: 'categoryId',
				type: 'string',
				default: '',
				description: 'UUID of the category for the line item',
			},
			{
				displayName: 'Category Name',
				name: 'categoryName',
				type: 'string',
				default: '',
				description: 'Name of the category for the line item',
			},
			{
				displayName: 'Clear Category ID',
				name: 'clearCategoryId',
				type: 'boolean',
				default: false,
				description: 'Whether to clear the category ID (sends null)',
			},
			{
				displayName: 'Clear Category Name',
				name: 'clearCategoryName',
				type: 'boolean',
				default: false,
				description: 'Whether to clear the category name (sends null)',
			},
			{
				displayName: 'Clear Cost',
				name: 'clearCost',
				type: 'boolean',
				default: false,
				description: 'Whether to clear the cost (sends null)',
			},
			{
				displayName: 'Cost',
				name: 'cost',
				type: 'number',
				default: 0,
				description: 'Internal cost of the line item',
			},
			{
				displayName: 'Discount Amount',
				name: 'discountAmount',
				type: 'number',
				default: 0,
				description: 'Fixed discount amount applied to the line item',
			},
			{
				displayName: 'Discount Percent',
				name: 'discountPercent',
				type: 'number',
				default: 0,
				description: 'Percentage discount applied to the line item',
			},
			{
				displayName: 'Discount Type',
				name: 'discountType',
				type: 'options',
				options: DISCOUNT_TYPE_OPTIONS,
				default: 'percent',
				description: 'Whether the discount is a percentage or a fixed amount',
			},
			{
				displayName: 'Display Order',
				name: 'displayOrder',
				type: 'number',
				default: 0,
				description: 'Position of the line item in the quote',
			},
			{
				displayName: 'Product Description',
				name: 'productDescription',
				type: 'string',
				default: '',
				description: 'Description shown for the line item',
			},
			{
				displayName: 'Product Name',
				name: 'productName',
				type: 'string',
				default: '',
				description: 'Name shown for the line item',
			},
			{
				displayName: 'Product SKU',
				name: 'productSku',
				type: 'string',
				default: '',
				description: 'SKU shown for the line item',
			},
			{
				displayName: 'Quantity',
				name: 'quantity',
				type: 'number',
				typeOptions: { minValue: 1 },
				default: 1,
				description: 'Quantity of the line item',
			},
			{
				displayName: 'Show Items to End User',
				name: 'showItemsToEndUser',
				type: 'boolean',
				default: false,
				description: 'Whether to show the bundle items to the end user',
			},
			{
				displayName: 'Unit Price',
				name: 'unitPrice',
				type: 'number',
				default: 0,
				description: 'Unit price of the line item',
			},
		],
	},
];

// ===================================================================
// Quote Number Config — Operations
// ===================================================================
// Org-wide singleton (no quoteId): the per-org quote numbering format.

export const quoteNumberConfigOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: NUMBER_CONFIG,
			},
		},
		options: [
			{
				name: 'Get',
				value: 'get',
				description: 'Get the organization quote number config',
				action: 'Get the quote number config',
			},
			{
				name: 'Get Next Number',
				value: 'getNext',
				description: 'Get the number the next new quote will get (read only; the counter does not move)',
				action: 'Get the next quote number',
			},
			{
				name: 'Update',
				value: 'update',
				description: 'Update the organization quote number config',
				action: 'Update the quote number config',
			},
		],
		default: 'get',
	},
];

// ===================================================================
// Quote Number Config — Fields
// ===================================================================
// All eight format fields are required by the backend, so they are modelled as
// explicit top-level fields (with sensible defaults) rather than a JSON blob.

export const quoteNumberConfigFields: INodeProperties[] = [
	{
		displayName: 'Prefix',
		name: 'prefix',
		type: 'string',
		default: '',
		description: 'Text prepended to every quote number (e.g. "Q")',
		displayOptions: {
			show: { resource: NUMBER_CONFIG, operation: ['update'] },
		},
	},
	{
		displayName: 'Year Token',
		name: 'yearToken',
		type: 'options',
		options: [
			{ name: 'Four-Digit Year', value: 'four' },
			{ name: 'None', value: 'none' },
			{ name: 'Two-Digit Year', value: 'two' },
		],
		default: 'none',
		description: 'Whether and how a year token is embedded in the quote number',
		displayOptions: {
			show: { resource: NUMBER_CONFIG, operation: ['update'] },
		},
	},
	{
		displayName: 'Month Token',
		name: 'monthToken',
		type: 'options',
		options: [
			{ name: 'Off', value: 'off' },
			{ name: 'Two-Digit Month', value: 'two' },
		],
		default: 'off',
		description: 'Whether and how a month token is embedded in the quote number',
		displayOptions: {
			show: { resource: NUMBER_CONFIG, operation: ['update'] },
		},
	},
	{
		displayName: 'Separator',
		name: 'separator',
		type: 'string',
		default: '-',
		description: 'Separator placed between quote number tokens',
		displayOptions: {
			show: { resource: NUMBER_CONFIG, operation: ['update'] },
		},
	},
	{
		displayName: 'Pad Width',
		name: 'padWidth',
		type: 'number',
		typeOptions: { minValue: 0, maxValue: 12 },
		default: 4,
		description: 'Number of digits the sequence is zero-padded to (e.g. 4 → 0001)',
		displayOptions: {
			show: { resource: NUMBER_CONFIG, operation: ['update'] },
		},
	},
	{
		displayName: 'Suffix',
		name: 'suffix',
		type: 'string',
		default: '',
		description: 'Text appended to every quote number',
		displayOptions: {
			show: { resource: NUMBER_CONFIG, operation: ['update'] },
		},
	},
	{
		displayName: 'Start Number',
		name: 'startNumber',
		type: 'number',
		typeOptions: { minValue: 0 },
		default: 1,
		description:
			'Sequence value the next quote starts from. Cannot be set below the current per-period issued floor.',
		displayOptions: {
			show: { resource: NUMBER_CONFIG, operation: ['update'] },
		},
	},
	{
		displayName: 'Reset Cadence',
		name: 'resetCadence',
		type: 'options',
		options: [
			{ name: 'Monthly', value: 'monthly' },
			{ name: 'Never', value: 'never' },
			{ name: 'Yearly', value: 'yearly' },
		],
		default: 'never',
		description: 'How often the sequence counter resets',
		displayOptions: {
			show: { resource: NUMBER_CONFIG, operation: ['update'] },
		},
	},
];
