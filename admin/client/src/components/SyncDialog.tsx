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
import { RefreshCw, CheckCircle, XCircle } from 'lucide-react';

interface SyncDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onSuccess: () => void;
}

interface SyncResult {
	success: boolean;
	created: number;
	blocked: number;
	totalLibreChat: number;
	totalLiteLLM: number;
}

export function SyncDialog({ open, onOpenChange, onSuccess }: SyncDialogProps) {
	const [loading, setLoading] = useState(false);
	const [result, setResult] = useState<SyncResult | null>(null);
	const [error, setError] = useState('');

	const handleSync = async () => {
		setError('');
		setResult(null);
		setLoading(true);

		try {
			const res = await fetch(`${API_URL}/api/sync/customers`, {
				method: 'POST',
				credentials: 'include',
			});

			if (res.ok) {
				const data = await res.json();
				setResult(data);
				onSuccess();
			} else {
				const data = await res.json();
				setError(data.message || 'Sync failed');
			}
		} catch (error) {
			setError('Failed to sync customers');
		} finally {
			setLoading(false);
		}
	};

	const handleClose = () => {
		setResult(null);
		setError('');
		onOpenChange(false);
	};

	return (
		<Dialog open={open} onOpenChange={handleClose}>
			<DialogContent className="sm:max-w-[500px]">
				<DialogHeader>
					<DialogTitle>Sync Customers with LiteLLM</DialogTitle>
					<DialogDescription>
						Synchronize LibreChat users with LiteLLM customer accounts
					</DialogDescription>
				</DialogHeader>

				<div className="py-4">
					{!result && !error && !loading && (
						<div className="text-sm text-muted-foreground space-y-2">
							<p>This will:</p>
							<ul className="list-disc list-inside space-y-1 ml-2">
								<li>Create LiteLLM accounts for new LibreChat users</li>
								<li>Block orphaned LiteLLM customers (deleted from LibreChat)</li>
								<li>Update customer information</li>
							</ul>
						</div>
					)}

					{loading && (
						<div className="flex items-center justify-center py-8">
							<RefreshCw className="h-8 w-8 animate-spin text-primary" />
							<span className="ml-3 text-lg">Syncing...</span>
						</div>
					)}

					{result && (
						<div className="space-y-4">
							<div className="flex items-center gap-2 text-green-600">
								<CheckCircle className="h-5 w-5" />
								<span className="font-semibold">Sync Completed Successfully</span>
							</div>
							<div className="grid grid-cols-2 gap-4 p-4 bg-muted rounded-lg">
								<div>
									<div className="text-sm text-muted-foreground">LibreChat Users</div>
									<div className="text-2xl font-bold">{result.totalLibreChat}</div>
								</div>
								<div>
									<div className="text-sm text-muted-foreground">LiteLLM Customers</div>
									<div className="text-2xl font-bold">{result.totalLiteLLM}</div>
								</div>
								<div>
									<div className="text-sm text-muted-foreground">Created</div>
									<div className="text-2xl font-bold text-green-600">{result.created}</div>
								</div>
								<div>
									<div className="text-sm text-muted-foreground">Blocked</div>
									<div className="text-2xl font-bold text-red-600">{result.blocked}</div>
								</div>
							</div>
						</div>
					)}

					{error && (
						<div className="flex items-center gap-2 text-red-600 p-4 bg-red-50 rounded-lg">
							<XCircle className="h-5 w-5" />
							<span>{error}</span>
						</div>
					)}
				</div>

				<DialogFooter>
					{!result && !loading && (
						<Button onClick={handleSync} disabled={loading}>
							<RefreshCw className="mr-2 h-4 w-4" />
							Start Sync
						</Button>
					)}
					{(result || error) && (
						<Button onClick={handleClose}>Close</Button>
					)}
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
