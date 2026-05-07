'use client';

import { useState } from 'react';
import { API_URL } from '@/lib/config';
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface Customer {
	id: string;
	email: string;
	username: string;
	maxBudget: number | null;
	currentSpend: number;
}

interface TopUpDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	customer: Customer;
	onSuccess: () => void;
}

export function TopUpDialog({ open, onOpenChange, customer, onSuccess }: TopUpDialogProps) {
	const [amount, setAmount] = useState('');
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState('');

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setError('');

		const topUpAmount = parseFloat(amount);
		if (isNaN(topUpAmount) || topUpAmount <= 0) {
			setError('Please enter a valid amount');
			return;
		}

		try {
			setLoading(true);
			const res = await fetch(`${API_URL}/api/customers/${customer.id}/topup`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				credentials: 'include',
				body: JSON.stringify({ amount: topUpAmount }),
			});

			if (res.ok) {
				onSuccess();
				onOpenChange(false);
				setAmount('');
			} else {
				const data = await res.json();
				setError(data.error || 'Failed to top up budget');
			}
		} catch (error) {
			setError('Failed to top up budget');
		} finally {
			setLoading(false);
		}
	};

	const formatCurrency = (value: number) => {
		return new Intl.NumberFormat('en-US', {
			style: 'currency',
			currency: 'USD',
		}).format(value);
	};

	const newBudget = customer.maxBudget ? customer.maxBudget + parseFloat(amount || '0') : parseFloat(amount || '0');

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-[425px]">
				<form onSubmit={handleSubmit}>
					<DialogHeader>
						<DialogTitle>Top Up Budget</DialogTitle>
						<DialogDescription>
							Add credits to {customer.email}'s account
						</DialogDescription>
					</DialogHeader>
					<div className="grid gap-4 py-4">
						<div className="grid gap-2">
							<Label>Current Budget</Label>
							<div className="text-2xl font-bold">
								{customer.maxBudget ? formatCurrency(customer.maxBudget) : 'N/A'}
							</div>
						</div>
						<div className="grid gap-2">
							<Label>Current Spend</Label>
							<div className="text-lg text-muted-foreground">
								{formatCurrency(customer.currentSpend)}
							</div>
						</div>
						<div className="grid gap-2">
							<Label htmlFor="amount">Top-Up Amount ($)</Label>
							<Input
								id="amount"
								type="number"
								step="0.01"
								min="0.01"
								placeholder="10.00"
								value={amount}
								onChange={(e) => setAmount(e.target.value)}
								required
							/>
						</div>
						{amount && parseFloat(amount) > 0 && (
							<div className="grid gap-2 p-4 bg-muted rounded-lg">
								<Label>New Budget</Label>
								<div className="text-2xl font-bold text-green-600">
									{formatCurrency(newBudget)}
								</div>
							</div>
						)}
						{error && (
							<div className="text-sm text-red-600">{error}</div>
						)}
					</div>
					<DialogFooter>
						<Button
							type="button"
							variant="outline"
							onClick={() => onOpenChange(false)}
							disabled={loading}
						>
							Cancel
						</Button>
						<Button type="submit" disabled={loading}>
							{loading ? 'Processing...' : 'Top Up'}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
