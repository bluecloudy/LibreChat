import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useState } from "react"
import { Wallet } from "lucide-react"

interface User {
  _id: string;
  email: string;
}

interface BalanceDialogProps {
  user: {
    _id: string;
    name?: string;
    email: string;
  };
  onBalanceUpdated?: () => void;
}

import Cookies from 'js-cookie';

export function BalanceDialog({ user, onBalanceUpdated }: BalanceDialogProps) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentBalance, setCurrentBalance] = useState<number | null>(null);

  const fetchBalance = async () => {
    try {
      const token = Cookies.get('admin_token');
      const res = await fetch(`http://localhost:3001/api/users/${user._id}/balance`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setCurrentBalance(data.tokenCredits);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      fetchBalance();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = Cookies.get('admin_token');
      const res = await fetch(`http://localhost:3001/api/users/${user._id}/balance`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ amount: Number(amount) }),
      });
      if (res.ok) {
        setOpen(false);
        setAmount('');
        if (onBalanceUpdated) onBalanceUpdated();
      } else {
        console.error('Failed to update balance');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
          <Wallet className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Manage Balance</DialogTitle>
          <DialogDescription>
            Add or remove credits for {user.email}.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <div className="flex justify-between items-center mb-4">
            <span className="text-sm font-medium">Current Balance:</span>
            <span className="text-lg font-bold">
              {currentBalance !== null ? currentBalance : 'Loading...'}
            </span>
          </div>
          <form onSubmit={handleSubmit} id="balance-form">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="amount" className="text-right">
                Amount
              </Label>
              <Input
                id="amount"
                type="number"
                placeholder="e.g. 1000 or -500"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="col-span-3"
                required
              />
            </div>
          </form>
        </div>
        <DialogFooter>
          <Button type="submit" form="balance-form" disabled={loading}>
            {loading ? 'Updating...' : 'Update Balance'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
