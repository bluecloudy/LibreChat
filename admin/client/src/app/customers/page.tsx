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
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreVertical, DollarSign, Ban, CheckCircle, RefreshCw, Eye } from 'lucide-react';
import { TopUpDialog } from '@/components/TopUpDialog';
import { SyncDialog } from '@/components/SyncDialog';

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

export default function CustomersPage() {
	const router = useRouter();
	const [customers, setCustomers] = useState<Customer[]>([]);
	const [loading, setLoading] = useState(true);
	const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
	const [topUpDialogOpen, setTopUpDialogOpen] = useState(false);
	const [syncDialogOpen, setSyncDialogOpen] = useState(false);

	const fetchCustomers = async () => {
		try {
			setLoading(true);
			const res = await fetch(`${API_URL}/api/customers`, {
				credentials: 'include',
			});
			if (res.ok) {
				const data = await res.json();
				setCustomers(data);
			}
		} catch (error) {
			console.error('Error fetching customers:', error);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchCustomers();
	}, []);

	const handleBlockToggle = async (customer: Customer) => {
		try {
			const res = await fetch(`${API_URL}/api/customers/${customer.id}`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				credentials: 'include',
				body: JSON.stringify({ blocked: !customer.blocked }),
			});

			if (res.ok) {
				fetchCustomers();
			}
		} catch (error) {
			console.error('Error toggling block status:', error);
		}
	};

	const handleTopUp = (customer: Customer) => {
		setSelectedCustomer(customer);
		setTopUpDialogOpen(true);
	};

	const handleViewDetails = (customerId: string) => {
		router.push(`/customers/${customerId}`);
	};

	const formatCurrency = (amount: number) => {
		return new Intl.NumberFormat('en-US', {
			style: 'currency',
			currency: 'USD',
		}).format(amount);
	};

	const formatDate = (dateString: string) => {
		return new Date(dateString).toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric',
		});
	};

	const getRemainingBudget = (customer: Customer) => {
		if (!customer.maxBudget) return 0;
		return Math.max(0, customer.maxBudget - customer.currentSpend);
	};

	const getBudgetPercentage = (customer: Customer) => {
		if (!customer.maxBudget) return 0;
		return (customer.currentSpend / customer.maxBudget) * 100;
	};

	if (loading) {
		return <div className="p-8">Loading customers...</div>;
	}

	return (
		<div className="space-y-6">
			<div className="flex justify-between items-center">
				<h1 className="text-3xl font-bold">Customer Management</h1>
				<Button onClick={() => setSyncDialogOpen(true)} variant="outline">
					<RefreshCw className="mr-2 h-4 w-4" />
					Sync Customers
				</Button>
			</div>

			<Card>
				<CardHeader>
					<CardTitle>All Customers ({customers.length})</CardTitle>
				</CardHeader>
				<CardContent>
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>User</TableHead>
								<TableHead>Email</TableHead>
								<TableHead>Budget</TableHead>
								<TableHead>Spent</TableHead>
								<TableHead>Remaining</TableHead>
								<TableHead>Status</TableHead>
								<TableHead>LiteLLM</TableHead>
								<TableHead className="text-right">Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{customers.map((customer) => {
								const remaining = getRemainingBudget(customer);
								const percentage = getBudgetPercentage(customer);
								const isLowBudget = percentage > 80;

								return (
									<TableRow key={customer.id}>
										<TableCell className="font-medium">
											{customer.username || 'N/A'}
										</TableCell>
										<TableCell>{customer.email}</TableCell>
										<TableCell>
											{customer.maxBudget ? formatCurrency(customer.maxBudget) : 'N/A'}
										</TableCell>
										<TableCell>
											<span className={isLowBudget ? 'text-red-600 font-semibold' : ''}>
												{formatCurrency(customer.currentSpend)}
											</span>
										</TableCell>
										<TableCell>
											<div className="flex items-center gap-2">
												<span className={isLowBudget ? 'text-red-600 font-semibold' : ''}>
													{customer.maxBudget ? formatCurrency(remaining) : 'N/A'}
												</span>
												{customer.maxBudget && (
													<div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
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
											</div>
										</TableCell>
										<TableCell>
											{customer.blocked ? (
												<Badge variant="destructive">Blocked</Badge>
											) : (
												<Badge variant="default">Active</Badge>
											)}
										</TableCell>
										<TableCell>
											{customer.hasLiteLLMAccount ? (
												<Badge variant="outline" className="bg-green-50">
													<CheckCircle className="mr-1 h-3 w-3" />
													Synced
												</Badge>
											) : (
												<Badge variant="outline" className="bg-yellow-50">
													Pending
												</Badge>
											)}
										</TableCell>
										<TableCell className="text-right">
											<DropdownMenu>
												<DropdownMenuTrigger asChild>
													<Button variant="ghost" className="h-8 w-8 p-0">
														<MoreVertical className="h-4 w-4" />
													</Button>
												</DropdownMenuTrigger>
												<DropdownMenuContent align="end">
													<DropdownMenuItem onClick={() => handleViewDetails(customer.id)}>
														<Eye className="mr-2 h-4 w-4" />
														View Details
													</DropdownMenuItem>
													<DropdownMenuItem onClick={() => handleTopUp(customer)}>
														<DollarSign className="mr-2 h-4 w-4" />
														Top Up Budget
													</DropdownMenuItem>
													<DropdownMenuItem onClick={() => handleBlockToggle(customer)}>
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
													</DropdownMenuItem>
												</DropdownMenuContent>
											</DropdownMenu>
										</TableCell>
									</TableRow>
								);
							})}
						</TableBody>
					</Table>
				</CardContent>
			</Card>

			{selectedCustomer && (
				<TopUpDialog
					open={topUpDialogOpen}
					onOpenChange={setTopUpDialogOpen}
					customer={selectedCustomer}
					onSuccess={fetchCustomers}
				/>
			)}

			<SyncDialog
				open={syncDialogOpen}
				onOpenChange={setSyncDialogOpen}
				onSuccess={fetchCustomers}
			/>
		</div>
	);
}
