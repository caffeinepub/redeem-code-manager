import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import {
  useGetCallerUserProfile,
  useGetAllRedeemCodes,
  useAddRedeemCode,
  useUpdateRedeemCode,
  useDeleteRedeemCode,
  useIsCallerAdmin,
} from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Label } from '@/components/ui/label';
import {
  Loader2,
  LogOut,
  Shield,
  Plus,
  Edit2,
  Trash2,
  ChevronLeft,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import type { RedeemCode } from '../backend';

export default function AdminPage() {
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [newCode, setNewCode] = useState('');
  const [editingCode, setEditingCode] = useState<RedeemCode | null>(null);
  const [deletingCode, setDeletingCode] = useState<string | null>(null);

  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { clear } = useInternetIdentity();

  const { data: userProfile } = useGetCallerUserProfile();
  const { data: allCodes, isLoading: codesLoading } = useGetAllRedeemCodes();
  const { data: isAdmin, isLoading: adminLoading } = useIsCallerAdmin();
  const addCodeMutation = useAddRedeemCode();
  const updateCodeMutation = useUpdateRedeemCode();
  const deleteCodeMutation = useDeleteRedeemCode();

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
    navigate({ to: '/login' });
  };

  const handleAddCode = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!newCode.trim()) {
      toast.error('Please enter a code');
      return;
    }

    try {
      await addCodeMutation.mutateAsync(newCode.trim());
      toast.success('Code added successfully');
      setNewCode('');
      setAddDialogOpen(false);
    } catch (error: any) {
      console.error('Add code error:', error);
      toast.error(error?.message || 'Failed to add code');
    }
  };

  const handleEditCode = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!editingCode) return;

    try {
      await updateCodeMutation.mutateAsync(editingCode);
      toast.success('Code updated successfully');
      setEditingCode(null);
      setEditDialogOpen(false);
    } catch (error: any) {
      console.error('Update code error:', error);
      toast.error(error?.message || 'Failed to update code');
    }
  };

  const handleDeleteCode = async () => {
    if (!deletingCode) return;

    try {
      await deleteCodeMutation.mutateAsync(deletingCode);
      toast.success('Code deleted successfully');
      setDeletingCode(null);
      setDeleteDialogOpen(false);
    } catch (error: any) {
      console.error('Delete code error:', error);
      toast.error(error?.message || 'Failed to delete code');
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

  const formatPrincipal = (principal?: any) => {
    if (!principal) return 'N/A';
    const principalStr = principal.toString();
    return `${principalStr.slice(0, 8)}...${principalStr.slice(-6)}`;
  };

  // Access control
  if (adminLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-destructive/10">
        <Card className="max-w-md border-destructive/30">
          <CardHeader>
            <div className="flex items-center justify-center w-16 h-16 bg-destructive/10 rounded-full mx-auto mb-4">
              <Shield className="w-8 h-8 text-destructive" />
            </div>
            <CardTitle className="text-center text-2xl font-display">Access Denied</CardTitle>
            <CardDescription className="text-center font-body">
              You do not have permission to access the admin panel.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              onClick={() => navigate({ to: '/dashboard' })}
              className="w-full font-display"
            >
              Return to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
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
                  ADMIN PANEL
                </h1>
                <p className="text-xs text-muted-foreground font-body">Code Vault Management</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                onClick={() => navigate({ to: '/dashboard' })}
                className="font-display border-border/50"
              >
                <ChevronLeft className="mr-2 h-4 w-4" />
                User Dashboard
              </Button>

              <div className="hidden sm:flex items-center space-x-3 px-4 py-2 bg-card/50 rounded-lg border border-border/50">
                <div className="flex items-center justify-center w-8 h-8 bg-primary/10 rounded-full">
                  <span className="text-xs font-display font-bold text-primary">
                    {userProfile?.displayName?.[0]?.toUpperCase() || '?'}
                  </span>
                </div>
                <span className="text-sm font-body font-medium">
                  {userProfile?.displayName || 'Admin'}
                </span>
                <Badge variant="outline" className="bg-primary/10 text-primary border-primary/30">
                  Admin
                </Badge>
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
      <main className="container mx-auto px-4 py-8">
        <div className="space-y-6 animate-slide-up">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="border-primary/20 shadow-glow">
              <CardHeader className="pb-3">
                <CardDescription className="font-body">Total Codes</CardDescription>
                <CardTitle className="text-3xl font-display">
                  {allCodes?.length || 0}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card className="border-success/20">
              <CardHeader className="pb-3">
                <CardDescription className="font-body">Available</CardDescription>
                <CardTitle className="text-3xl font-display text-success">
                  {allCodes?.filter((c) => !c.isUsed).length || 0}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card className="border-muted">
              <CardHeader className="pb-3">
                <CardDescription className="font-body">Used</CardDescription>
                <CardTitle className="text-3xl font-display text-muted-foreground">
                  {allCodes?.filter((c) => c.isUsed).length || 0}
                </CardTitle>
              </CardHeader>
            </Card>
          </div>

          {/* Codes Table */}
          <Card className="border-border/50">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl font-display">Redeem Codes</CardTitle>
                  <CardDescription className="font-body">
                    Manage all redeem codes in the system
                  </CardDescription>
                </div>
                <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="font-display shadow-glow">
                      <Plus className="mr-2 h-4 w-4" />
                      Add New Code
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle className="font-display">Add New Redeem Code</DialogTitle>
                      <DialogDescription className="font-body">
                        Enter a unique code to add to the system.
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleAddCode}>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="newCode" className="font-body">
                            Code
                          </Label>
                          <Input
                            id="newCode"
                            placeholder="Enter code..."
                            value={newCode}
                            onChange={(e) => setNewCode(e.target.value.toUpperCase())}
                            className="font-mono tracking-wider"
                            disabled={addCodeMutation.isPending}
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setAddDialogOpen(false);
                            setNewCode('');
                          }}
                          disabled={addCodeMutation.isPending}
                        >
                          Cancel
                        </Button>
                        <Button type="submit" disabled={addCodeMutation.isPending}>
                          {addCodeMutation.isPending ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              Adding...
                            </>
                          ) : (
                            'Add Code'
                          )}
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              {codesLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : !allCodes || allCodes.length === 0 ? (
                <div className="text-center py-12">
                  <div className="flex items-center justify-center w-16 h-16 bg-muted rounded-full mx-auto mb-4">
                    <Shield className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <p className="text-muted-foreground font-body text-lg">No codes yet</p>
                  <p className="text-sm text-muted-foreground mt-2 font-body">
                    Click "Add New Code" to create your first redeem code
                  </p>
                </div>
              ) : (
                <div className="rounded-md border border-border/50 overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/30">
                        <TableHead className="font-display">Code</TableHead>
                        <TableHead className="font-display">Status</TableHead>
                        <TableHead className="font-display">Redeemed By</TableHead>
                        <TableHead className="font-display">Redeemed At</TableHead>
                        <TableHead className="text-right font-display">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {allCodes.map((code, index) => (
                        <TableRow key={index} className="hover:bg-muted/20">
                          <TableCell className="font-mono font-semibold tracking-wider">
                            {code.code}
                          </TableCell>
                          <TableCell>
                            {code.isUsed ? (
                              <Badge
                                variant="outline"
                                className="bg-muted text-muted-foreground border-muted"
                              >
                                <XCircle className="mr-1 h-3 w-3" />
                                Used
                              </Badge>
                            ) : (
                              <Badge
                                variant="outline"
                                className="bg-success/10 text-success border-success/30"
                              >
                                <CheckCircle2 className="mr-1 h-3 w-3" />
                                Available
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="font-mono text-xs">
                            {formatPrincipal(code.redeemedBy)}
                          </TableCell>
                          <TableCell className="text-sm font-body">
                            {formatDate(code.redeemedAt)}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end space-x-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setEditingCode(code);
                                  setEditDialogOpen(true);
                                }}
                                className="h-8 w-8 hover:bg-primary/10 hover:text-primary"
                              >
                                <Edit2 className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setDeletingCode(code.code);
                                  setDeleteDialogOpen(true);
                                }}
                                className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-display">Edit Redeem Code</DialogTitle>
            <DialogDescription className="font-body">
              Update the code details below.
            </DialogDescription>
          </DialogHeader>
          {editingCode && (
            <form onSubmit={handleEditCode}>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="editCode" className="font-body">
                    Code
                  </Label>
                  <Input
                    id="editCode"
                    value={editingCode.code}
                    onChange={(e) =>
                      setEditingCode({ ...editingCode, code: e.target.value.toUpperCase() })
                    }
                    className="font-mono tracking-wider"
                    disabled={updateCodeMutation.isPending}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setEditDialogOpen(false);
                    setEditingCode(null);
                  }}
                  disabled={updateCodeMutation.isPending}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={updateCodeMutation.isPending}>
                  {updateCodeMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    'Update Code'
                  )}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">Are you sure?</AlertDialogTitle>
            <AlertDialogDescription className="font-body">
              This action cannot be undone. This will permanently delete the code{' '}
              <span className="font-mono font-bold">{deletingCode}</span> from the system.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => setDeletingCode(null)}
              disabled={deleteCodeMutation.isPending}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteCode}
              disabled={deleteCodeMutation.isPending}
              className="bg-destructive hover:bg-destructive/90"
            >
              {deleteCodeMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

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
