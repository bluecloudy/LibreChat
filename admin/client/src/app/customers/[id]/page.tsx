'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { API_URL } from '@/lib/config';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table';
import { ArrowLeft, DollarSign, Ban, CheckCircle, TrendingUp } from 'lucide-react';
import { TopUpDialog } from '@/components/TopUpDialog';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface Customer {
	id: string;
	email: string;
	username: string;
	createdAt: string;
	maxBudget: number | null;
	currentSpend: number;
	budgetDuration: string;
	blocked: boolean;
	hasLiteLLMAccount: boolean;
}

interface SpendRecord {
	request_id: string;
	user: string;
	model: string;
	spend: number;
	total_tokens: number;
	startTime: string;
}

interface SpendResponse {
	data: SpendRecord[];
	total: number;
	page: number;
	page_size: number;
}

export default function CustomerDetailPage({ params }: { params: { id: string } }) {
	const router = useRouter();
	const [customer, setCustomer] = useState<Customer | null>(null);
	const [spendHistory, setSpendHistory] = useState<SpendRecord[]>([]);
	const [loading, setLoading] = useState(true);
	const [topUpDialogOpen, setTopUpDialogOpen] = useState(false);
	const [page, setPage] = useState(1);
	const [total, setTotal] = useState(0);
	const pageSize = 20;

	const fetchCustomer = async () => {
		try {
			const res = await fetch(`${API_URL}/api/customers/${params.id}`, {
				credentials: 'include',
			});
			if (res.ok) {
				const data = await res.json();
				setCustomer(data);
			}
		} catch (error) {
			console.error('Error fetching customer:', error);
		}
	};

	const fetchSpendHistory = async () => {
		try {
			const res = await fetch(
				`${API_URL}/api/customers/${params.id}/spend?page=${page}&pageSize=${pageSize}`,
				{ credentials: 'include' }
			);
			if (res.ok) {
				const data: SpendResponse = await res.json();
				setSpendHistory(data.data);
				setTotal(data.total);
			}
		} catch (error) {
			console.error('Error fetching spend history:', error);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchCustomer();
		fetchSpendHistory();
	}, [params.id, page]);

	const handleBlockToggle = async () => {
		if (!customer) return;

		try {
			const res = await fetch(`${API_URL}/api/customers/${customer.id}`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				credentials: 'include',
				body: JSON.stringify({ blocked: !customer.blocked }),
			});

			if (res.ok) {
				fetchCustomer();
			}
		} catch (error) {
			console.error('Error toggling block status:', error);
		}
	};

	const formatCurrency = (amount: number) => {
		return new Intl.NumberFormat('en-US', {
			style: 'currency',
			currency: 'USD',
		}).format(amount);
	};

	const formatDate = (dateString: string) => {
		return new Date(dateString).toLocaleString('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric',
			hour: '2-digit',
			minute: '2-digit',
		});
	};

	const getRemainingBudget = () => {
		if (!customer || !customer.maxBudget) return 0;
		return Math.max(0, customer.maxBudget - customer.currentSpend);
	};

	const getBudgetPercentage = () => {
		if (!customer || !customer.maxBudget) return 0;
		return (customer.currentSpend / customer.maxBudget) * 100;
	};

	// Aggregate spend by day for chart
	const getChartData = () => {
		const dailySpend = new Map<string, number>();

		spendHistory.forEach((record) => {
			const date = new Date(record.startTime).toLocaleDateString('en-US', {
				month: 'short',
				day: 'numeric',
			});
			dailySpend.set(date, (dailySpend.get(date) || 0) + record.spend);
		});

		return Array.from(dailySpend.entries())
			.map(([date, spend]) => ({ date, spend }))
			.reverse();
	};

	if (loading || !customer) {
		return <div className="p-8">Loading customer details...</div>;
	}

	const remaining = getRemainingBudget();
	const percentage = getBudgetPercentage();
	const chartData = getChartData();

	return (
		<div className="space-y-6">
			<div className="flex items-center gap-4">
				<Button variant="ghost" size="icon" onClick={() => router.back()}>
					<ArrowLeft className="h-5 w-5" />
				</Button>
				<h1 className="text-3xl font-bold">Customer Details</h1>
			</div>

			{/* Customer Info Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardHeader className="pb-3">
						<CardTitle className="text-sm font-medium text-muted-foreground">
							Email
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-lg font-semibold">{customer.email}</div>
						<div className="text-sm text-muted-foreground mt-1">
							{customer.username || 'No username'}
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="pb-3">
						<CardTitle className="text-sm font-medium text-muted-foreground">
							Budget
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">
							{customer.maxBudget ? formatCurrency(customer.maxBudget) : 'N/A'}
						</div>
						<div className="text-sm text-muted-foreground mt-1">
							{customer.budgetDuration || 'N/A'}
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="pb-3">
						<CardTitle className="text-sm font-medium text-muted-foreground">
							Spent / Remaining
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold text-red-600">
							{formatCurrency(customer.currentSpend)}
						</div>
						<div className="text-sm text-green-600 mt-1">
							{customer.maxBudget ? formatCurrency(remaining) : 'N/A'} left
						</div>
						{customer.maxBudget && (
							<div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden mt-2">
								<div
									className={`h-full ${percentage > 90
											? 'bg-red-500'
											: percentage > 70
												? 'bg-yellow-500'
												: 'bg-green-500'
										}`}
									style={{ width: `${Math.min(percentage, 100)}%` }}
								/>
							</div>
						)}
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="pb-3">
						<CardTitle className="text-sm font-medium text-muted-foreground">
							Status
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="space-y-2">
							{customer.blocked ? (
								<Badge variant="destructive">Blocked</Badge>
							) : (
								<Badge variant="default">Active</Badge>
							)}
							{customer.hasLiteLLMAccount && (
								<Badge variant="outline" className="bg-green-50 ml-2">
									<CheckCircle className="mr-1 h-3 w-3" />
									Synced
								</Badge>
							)}
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Actions */}
			<div className="flex gap-2">
				<Button onClick={() => setTopUpDialogOpen(true)}>
					<DollarSign className="mr-2 h-4 w-4" />
					Top Up Budget
				</Button>
				<Button variant="outline" onClick={handleBlockToggle}>
					{customer.blocked ? (
						<>
							<CheckCircle className="mr-2 h-4 w-4" />
							Unblock User
						</>
					) : (
						<>
							<Ban className="mr-2 h-4 w-4" />
							Block User
						</>
					)}
				</Button>
			</div>

			{/* Spend Chart */}
			{chartData.length > 0 && (
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<TrendingUp className="h-5 w-5" />
							Spend Trend
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="h-[300px] w-full">
							<ResponsiveContainer width="100%" height="100%">
								<LineChart data={chartData}>
									<CartesianGrid strokeDasharray="3 3" vertical={false} />
									<XAxis
										dataKey="date"
										stroke="#888888"
										fontSize={12}
										tickLine={false}
										axisLine={false}
									/>
									<YAxis
										stroke="#888888"
										fontSize={12}
										tickLine={false}
										axisLine={false}
										tickFormatter={(value) => `$${value.toFixed(2)}`}
									/>
									<Tooltip
										cursor={{ fill: 'transparent' }}
										contentStyle={{
											borderRadius: '8px',
											border: 'none',
											boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
										}}
										formatter={(value: number) => [`$${value.toFixed(4)}`, 'Spend']}
									/>
									<Line
										type="monotone"
										dataKey="spend"
										stroke="#ef4444"
										strokeWidth={2}
										dot={false}
									/>
								</LineChart>
							</ResponsiveContainer>
						</div>
					</CardContent>
				</Card>
			)}

			{/* Spend History Table */}
			<Card>
				<CardHeader>
					<CardTitle>Spend History ({total} records)</CardTitle>
				</CardHeader>
				<CardContent>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Date & Time</TableHead>
								<TableHead>Model</TableHead>
								<TableHead>Tokens</TableHead>
								<TableHead className="text-right">Cost</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{spendHistory.map((record) => (
								<TableRow key={record.request_id}>
									<TableCell>{formatDate(record.startTime)}</TableCell>
									<TableCell>
										<Badge variant="outline">{record.model}</Badge>
									</TableCell>
									<TableCell>{record.total_tokens.toLocaleString()}</TableCell>
									<TableCell className="text-right font-mono">
										{formatCurrency(record.spend)}
									</TableCell>
								</TableRow>
							))}
						</TableBody>
					</Table>

					{/* Pagination */}
					{total > pageSize && (
						<div className="flex justify-between items-center mt-4">
							<div className="text-sm text-muted-foreground">
								Showing {(page - 1) * pageSize + 1} to {Math.min(page * pageSize, total)} of {total}
							</div>
							<div className="flex gap-2">
								<Button
									variant="outline"
									size="sm"
									onClick={() => setPage(page - 1)}
									disabled={page === 1}
								>
									Previous
								</Button>
								<Button
									variant="outline"
									size="sm"
									onClick={() => setPage(page + 1)}
									disabled={page * pageSize >= total}
								>
									Next
								</Button>
							</div>
						</div>
					)}
				</CardContent>
			</Card>

			{customer && (
				<TopUpDialog
					open={topUpDialogOpen}
					onOpenChange={setTopUpDialogOpen}
					customer={customer}
					onSuccess={fetchCustomer}
				/>
			)}
		</div>
	);
}
