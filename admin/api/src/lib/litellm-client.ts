import axios, { AxiosInstance, AxiosError } from 'axios';

/**
 * LiteLLM API Client
 * 
 * Modular client for interacting with LiteLLM Proxy API v1.80.11
 * Organized into sub-clients: customers, keys, spend, budgets
 */

// ============================================================================
// Types
// ============================================================================

export interface LiteLLMConfig {
	baseURL: string;
	masterKey: string;
	timeout?: number;
}

export interface LiteLLMCustomer {
	user_id: string;
	alias?: string;
	max_budget?: number;
	spend?: number;
	budget_duration?: string;
	budget_reset_at?: string;
	allowed_cache_controls?: string[];
	model_spend?: Record<string, number>;
	model_max_budget?: Record<string, number>;
	blocked?: boolean;
}

export interface CreateCustomerRequest {
	user_id: string;
	alias?: string;
	max_budget?: number;
	budget_duration?: string;
}

export interface UpdateCustomerRequest {
	user_id: string;
	max_budget?: number;
	budget_duration?: string;
	blocked?: boolean;
}

export interface SpendLog {
	request_id: string;
	api_key: string;
	user: string;
	model: string;
	spend: number;
	total_tokens: number;
	prompt_tokens: number;
	completion_tokens: number;
	startTime: string;
	endTime: string;
}

export interface SpendLogsV2Request {
	user_id?: string;
	start_date?: string;
	end_date?: string;
	page?: number;
	page_size?: number;
}

export interface SpendLogsV2Response {
	data: SpendLog[];
	total: number;
	page: number;
	page_size: number;
}

// ============================================================================
// Sub-Clients
// ============================================================================

/**
 * Customer Management Sub-Client
 * Handles /customer/* endpoints
 */
class LiteLLMCustomers {
	constructor(private http: AxiosInstance) { }

	/**
	 * Create a new customer
	 * POST /customer/new
	 */
	async create(data: CreateCustomerRequest): Promise<LiteLLMCustomer> {
		const response = await this.http.post('/customer/new', data);
		return response.data;
	}

	/**
	 * Get customer by user_id
	 * GET /customer/info?user_id={user_id}
	 */
	async get(userId: string): Promise<LiteLLMCustomer> {
		const response = await this.http.get('/customer/info', {
			params: { user_id: userId },
		});
		return response.data;
	}

	/**
	 * Update customer
	 * POST /customer/update
	 */
	async update(data: UpdateCustomerRequest): Promise<LiteLLMCustomer> {
		const response = await this.http.post('/customer/update', data);
		return response.data;
	}

	/**
	 * List all customers
	 * GET /customer/list
	 */
	async list(): Promise<LiteLLMCustomer[]> {
		const response = await this.http.get('/customer/list');
		return response.data;
	}

	/**
	 * Block a customer
	 * POST /customer/block
	 */
	async block(userId: string): Promise<{ status: string }> {
		const response = await this.http.post('/customer/block', {
			user_ids: [userId],
		});
		return response.data;
	}

	/**
	 * Unblock a customer
	 * POST /customer/unblock
	 */
	async unblock(userId: string): Promise<{ status: string }> {
		const response = await this.http.post('/customer/unblock', {
			user_ids: [userId],
		});
		return response.data;
	}

	/**
	 * Delete a customer
	 * POST /customer/delete
	 */
	async delete(userId: string): Promise<{ status: string }> {
		const response = await this.http.post('/customer/delete', {
			user_ids: [userId],
		});
		return response.data;
	}
}

/**
 * Spend Tracking Sub-Client
 * Handles /spend/* endpoints
 */
class LiteLLMSpend {
	constructor(private http: AxiosInstance) { }

	/**
	 * Get spend logs (v2 with pagination)
	 * GET /spend/logs/v2
	 */
	async logsV2(params: SpendLogsV2Request): Promise<SpendLogsV2Response> {
		const response = await this.http.get('/spend/logs/v2', { params });
		return response.data;
	}

	/**
	 * Get global spend report
	 * GET /global/spend/report
	 */
	async globalReport(params?: {
		start_date?: string;
		end_date?: string;
	}): Promise<any> {
		const response = await this.http.get('/global/spend/report', { params });
		return response.data;
	}

	/**
	 * Calculate spend for a specific user
	 * GET /spend/calculate
	 */
	async calculate(userId: string, startDate?: string, endDate?: string): Promise<number> {
		const response = await this.http.get('/spend/calculate', {
			params: {
				user_id: userId,
				start_date: startDate,
				end_date: endDate,
			},
		});
		return response.data.total_spend ?? 0;
	}
}

/**
 * Key Management Sub-Client
 * Handles /key/* endpoints
 */
class LiteLLMKeys {
	constructor(private http: AxiosInstance) { }

	/**
	 * Generate a new key
	 * POST /key/generate
	 */
	async generate(data: {
		user_id?: string;
		max_budget?: number;
		budget_duration?: string;
		models?: string[];
	}): Promise<{ key: string; key_name: string }> {
		const response = await this.http.post('/key/generate', data);
		return response.data;
	}

	/**
	 * Get key info
	 * GET /key/info?key={key}
	 */
	async get(key: string): Promise<any> {
		const response = await this.http.get('/key/info', {
			params: { key },
		});
		return response.data;
	}

	/**
	 * Update key
	 * POST /key/update
	 */
	async update(key: string, data: {
		max_budget?: number;
		budget_duration?: string;
	}): Promise<any> {
		const response = await this.http.post('/key/update', {
			key,
			...data,
		});
		return response.data;
	}

	/**
	 * List all keys
	 * GET /key/list
	 */
	async list(): Promise<any[]> {
		const response = await this.http.get('/key/list');
		return response.data;
	}

	/**
	 * Delete a key
	 * POST /key/delete
	 */
	async delete(key: string): Promise<{ status: string }> {
		const response = await this.http.post('/key/delete', { keys: [key] });
		return response.data;
	}
}

/**
 * Budget Management Sub-Client
 * Handles /budget/* endpoints (if available)
 */
class LiteLLMBudgets {
	constructor(private http: AxiosInstance) { }

	/**
	 * Create a budget
	 * POST /budget/new
	 */
	async create(data: {
		user_id: string;
		max_budget: number;
		duration?: string;
	}): Promise<any> {
		const response = await this.http.post('/budget/new', data);
		return response.data;
	}

	/**
	 * Get budget info
	 * GET /budget/info?user_id={user_id}
	 */
	async get(userId: string): Promise<any> {
		const response = await this.http.get('/budget/info', {
			params: { user_id: userId },
		});
		return response.data;
	}

	/**
	 * Update budget
	 * POST /budget/update
	 */
	async update(userId: string, data: {
		max_budget?: number;
		duration?: string;
	}): Promise<any> {
		const response = await this.http.post('/budget/update', {
			user_id: userId,
			...data,
		});
		return response.data;
	}

	/**
	 * List all budgets
	 * GET /budget/list
	 */
	async list(): Promise<any[]> {
		const response = await this.http.get('/budget/list');
		return response.data;
	}

	/**
	 * Delete a budget
	 * POST /budget/delete
	 */
	async delete(userId: string): Promise<{ status: string }> {
		const response = await this.http.post('/budget/delete', {
			user_ids: [userId],
		});
		return response.data;
	}
}

// ============================================================================
// Main Client
// ============================================================================

/**
 * Main LiteLLM API Client
 * 
 * Usage:
 * ```typescript
 * const litellm = new LiteLLMClient({
 *   baseURL: process.env.LITELLM_API_URL!,
 *   masterKey: process.env.LITELLM_MASTER_KEY!,
 * });
 * 
 * // Use sub-clients
 * const customer = await litellm.customers.create({ user_id: '123', max_budget: 10 });
 * const logs = await litellm.spend.logsV2({ user_id: '123' });
 * ```
 */
export class LiteLLMClient {
	private http: AxiosInstance;
	private _customers?: LiteLLMCustomers;
	private _spend?: LiteLLMSpend;
	private _keys?: LiteLLMKeys;
	private _budgets?: LiteLLMBudgets;

	constructor(config: LiteLLMConfig) {
		this.http = axios.create({
			baseURL: config.baseURL,
			timeout: config.timeout ?? 30000,
			headers: {
				'Authorization': `Bearer ${config.masterKey}`,
				'Content-Type': 'application/json',
			},
		});

		// Add response interceptor for error handling
		this.http.interceptors.response.use(
			(response) => response,
			(error: AxiosError) => {
				if (error.response) {
					const status = error.response.status;
					const data = error.response.data as any;

					console.error('[LiteLLM API Error]', {
						status,
						message: data?.error ?? data?.detail ?? error.message,
						endpoint: error.config?.url,
					});
				}
				throw error;
			}
		);
	}

	/**
	 * Customer Management
	 */
	get customers(): LiteLLMCustomers {
		if (!this._customers) {
			this._customers = new LiteLLMCustomers(this.http);
		}
		return this._customers;
	}

	/**
	 * Spend Tracking
	 */
	get spend(): LiteLLMSpend {
		if (!this._spend) {
			this._spend = new LiteLLMSpend(this.http);
		}
		return this._spend;
	}

	/**
	 * Key Management
	 */
	get keys(): LiteLLMKeys {
		if (!this._keys) {
			this._keys = new LiteLLMKeys(this.http);
		}
		return this._keys;
	}

	/**
	 * Budget Management
	 */
	get budgets(): LiteLLMBudgets {
		if (!this._budgets) {
			this._budgets = new LiteLLMBudgets(this.http);
		}
		return this._budgets;
	}
}

// ============================================================================
// Singleton Instance
// ============================================================================

let litellmInstance: LiteLLMClient | null = null;

/**
 * Get singleton LiteLLM client instance
 */
export function getLiteLLMClient(): LiteLLMClient {
	if (!litellmInstance) {
		const baseURL = process.env.LITELLM_API_URL;
		const masterKey = process.env.LITELLM_MASTER_KEY;

		if (!baseURL || !masterKey) {
			throw new Error(
				'Missing LiteLLM configuration. Please set LITELLM_API_URL and LITELLM_MASTER_KEY environment variables.'
			);
		}

		litellmInstance = new LiteLLMClient({
			baseURL,
			masterKey,
		});
	}

	return litellmInstance;
}

// Export singleton instance as default
export const litellm = getLiteLLMClient();
