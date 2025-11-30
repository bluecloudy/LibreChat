import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Users, CreditCard } from 'lucide-react';

export default function Home() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link href="/users">
          <Card className="hover:bg-gray-50 transition cursor-pointer">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Manage Users
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Users</div>
              <p className="text-xs text-muted-foreground">
                View and manage system users
              </p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/transactions">
          <Card className="hover:bg-gray-50 transition cursor-pointer">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Transaction History
              </CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Transactions</div>
              <p className="text-xs text-muted-foreground">
                View transaction history
              </p>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}
