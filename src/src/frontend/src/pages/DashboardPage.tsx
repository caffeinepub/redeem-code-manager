import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import {
  useGetCallerUserProfile,
  useGetUserRedemptionHistory,
  useRedeemCode,
  useIsCallerAdmin,
} from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Loader2,
  LogOut,
  Trophy,
  Clock,
  Shield,
  ChevronRight,
  Ticket,
} from 'lucide-react';
import { toast } from 'sonner';
import ProfileSetupModal from '../components/ProfileSetupModal';

export default function DashboardPage() {
  const [redeemInput, setRedeemInput] = useState('');
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { clear, identity } = useInternetIdentity();
  
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  const { data: redemptionHistory, isLoading: historyLoading } = useGetUserRedemptionHistory();
  const { data: isAdmin } = useIsCallerAdmin();
  const redeemMutation = useRedeemCode();

  const isAuthenticated = !!identity;
  const showProfileSetup = isAuthenticated && !profileLoading && isFetched && userProfile === null;

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
    navigate({ to: '/login' });
  };

  const handleRedeem = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!redeemInput.trim()) {
      toast.error('Please enter a redeem code');
      return;
    }

    try {
      await redeemMutation.mutateAsync(redeemInput.trim());
      toast.success('Code Redeemed Successfully', {
        description: 'Your code has been added to your redemption history.',
      });
      setRedeemInput('');
    } catch (error: any) {
      console.error('Redeem error:', error);
      const errorMessage = error?.message || 'Invalid or Used Code';
      toast.error(errorMessage);
    }
  };

  const formatDate = (timestamp?: bigint) => {
    if (!timestamp) return 'N/A';
    const date = new Date(Number(timestamp) / 1000000);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (showProfileSetup) {
    return <ProfileSetupModal open={true} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Header */}
      <header className="border-b border-border/50 backdrop-blur-sm bg-card/30 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-10 h-10 bg-primary/10 rounded-xl shadow-glow">
                <Shield className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-display font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  CODE VAULT
                </h1>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {isAdmin && (
                <Button
                  variant="outline"
                  onClick={() => navigate({ to: '/admin' })}
                  className="font-display border-primary/30 hover:border-primary/50 hover:shadow-glow"
                >
                  <Shield className="mr-2 h-4 w-4" />
                  Admin Panel
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              )}
              
              <div className="hidden sm:flex items-center space-x-3 px-4 py-2 bg-card/50 rounded-lg border border-border/50">
                <div className="flex items-center justify-center w-8 h-8 bg-primary/10 rounded-full">
                  <span className="text-xs font-display font-bold text-primary">
                    {userProfile?.displayName?.[0]?.toUpperCase() || '?'}
                  </span>
                </div>
                <span className="text-sm font-body font-medium">
                  {userProfile?.displayName || 'User'}
                </span>
              </div>

              <Button
                variant="ghost"
                size="icon"
                onClick={handleLogout}
                className="hover:bg-destructive/10 hover:text-destructive"
              >
                <LogOut className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="space-y-6 animate-slide-up">
          {/* Welcome Card */}
          <Card className="border-primary/20 shadow-glow bg-gradient-to-br from-card to-card/50">
            <CardHeader>
              <CardTitle className="text-3xl font-display">
                Welcome back, {userProfile?.displayName || 'User'}!
              </CardTitle>
              <CardDescription className="font-body text-base">
                Enter your redeem code below to claim your rewards
              </CardDescription>
            </CardHeader>
          </Card>

          {/* Redeem Code Card */}
          <Card className="border-primary/30 shadow-glow-lg">
            <CardHeader>
              <CardTitle className="flex items-center text-2xl font-display">
                <Ticket className="mr-2 h-6 w-6 text-primary" />
                Redeem Code
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleRedeem} className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-3">
                  <Input
                    placeholder="Enter your code here..."
                    value={redeemInput}
                    onChange={(e) => setRedeemInput(e.target.value.toUpperCase())}
                    className="flex-1 text-lg font-body tracking-wider shadow-glow focus:shadow-glow-lg transition-shadow"
                    disabled={redeemMutation.isPending}
                  />
                  <Button
                    type="submit"
                    size="lg"
                    disabled={redeemMutation.isPending}
                    className="font-display font-semibold shadow-glow hover:shadow-glow-lg transition-all duration-300 hover:scale-105 sm:w-auto w-full"
                  >
                    {redeemMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Redeeming...
                      </>
                    ) : (
                      <>
                        <Trophy className="mr-2 h-5 w-5" />
                        Redeem Now
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Redemption History */}
          <Card className="border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center text-xl font-display">
                <Clock className="mr-2 h-5 w-5 text-primary" />
                Redemption History
              </CardTitle>
              <CardDescription className="font-body">
                Your previously redeemed codes
              </CardDescription>
            </CardHeader>
            <CardContent>
              {historyLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : !redemptionHistory || redemptionHistory.length === 0 ? (
                <div className="text-center py-12">
                  <div className="flex items-center justify-center w-16 h-16 bg-muted rounded-full mx-auto mb-4">
                    <Trophy className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <p className="text-muted-foreground font-body text-lg">
                    No codes redeemed yet
                  </p>
                  <p className="text-sm text-muted-foreground mt-2 font-body">
                    Start by redeeming your first code above
                  </p>
                </div>
              ) : (
                <ScrollArea className="h-[300px] pr-4">
                  <div className="space-y-3">
                    {redemptionHistory.map((item, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-4 bg-muted/30 rounded-lg border border-border/50 hover:border-primary/30 transition-colors"
                      >
                        <div className="flex-1">
                          <p className="font-mono font-semibold text-lg tracking-wider">
                            {item.code}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1 font-body">
                            Redeemed: {formatDate(item.redeemedAt)}
                          </p>
                        </div>
                        <Badge variant="outline" className="bg-success/10 text-success border-success/30">
                          Claimed
                        </Badge>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/50 mt-16 py-6">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-muted-foreground font-body">
            © 2026. Built with love using{' '}
            <a
              href="https://caffeine.ai"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
