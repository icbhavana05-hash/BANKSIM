'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Loader2, Database, Trash2, AlertTriangle, RefreshCw, ShieldAlert } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  getDatabaseStats,
  wipeDatabase,
  wipeCollection,
  checkIsSuperAdmin,
  type DatabaseStats,
} from '@/app/actions';

export default function DatabaseManagementPage() {
  const router = useRouter();
  const [stats, setStats] = useState<DatabaseStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isWiping, setIsWiping] = useState(false);
  const [confirmationText, setConfirmationText] = useState('');
  const [selectedCollection, setSelectedCollection] = useState<string | null>(null);
  const [collectionConfirmation, setCollectionConfirmation] = useState('');
  const [isSuperAdmin, setIsSuperAdmin] = useState<boolean | null>(null);
  const { toast } = useToast();

  // Check if user is super-admin
  useEffect(() => {
    (async () => {
      const superAdmin = await checkIsSuperAdmin();
      setIsSuperAdmin(superAdmin);
      if (!superAdmin) {
        toast({
          variant: 'destructive',
          title: 'Access Denied',
          description: 'Only super-admins can access this page',
        });
        router.push('/dashboard');
      }
    })();
  }, [router, toast]);

  const loadStats = async () => {
    setIsLoading(true);
    try {
      const data = await getDatabaseStats();
      setStats(data);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to load database statistics',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isSuperAdmin) {
      loadStats();
    }
  }, [isSuperAdmin]);

  const handleWipeDatabase = async () => {
    if (confirmationText !== 'WIPE ALL DATA') {
      toast({
        variant: 'destructive',
        title: 'Invalid Confirmation',
        description: 'Please type exactly: WIPE ALL DATA',
      });
      return;
    }

    setIsWiping(true);
    try {
      const result = await wipeDatabase(confirmationText);

      if (result.success) {
        toast({
          title: 'Database Wiped',
          description: `Successfully deleted ${result.deletedCount} documents from the database.`,
        });
        setConfirmationText('');
        await loadStats();
      } else {
        toast({
          variant: 'destructive',
          title: 'Wipe Failed',
          description: result.error || 'Failed to wipe database',
        });
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'An unexpected error occurred',
      });
    } finally {
      setIsWiping(false);
    }
  };

  const handleWipeCollection = async (collectionName: string) => {
    const expectedText = `DELETE ${collectionName.toUpperCase()}`;
    
    if (collectionConfirmation !== expectedText) {
      toast({
        variant: 'destructive',
        title: 'Invalid Confirmation',
        description: `Please type exactly: ${expectedText}`,
      });
      return;
    }

    setIsWiping(true);
    try {
      const result = await wipeCollection(collectionName, collectionConfirmation);

      if (result.success) {
        toast({
          title: 'Collection Wiped',
          description: `Successfully deleted ${result.deletedCount} documents from ${collectionName}.`,
        });
        setCollectionConfirmation('');
        setSelectedCollection(null);
        await loadStats();
      } else {
        toast({
          variant: 'destructive',
          title: 'Wipe Failed',
          description: result.error || 'Failed to wipe collection',
        });
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'An unexpected error occurred',
      });
    } finally {
      setIsWiping(false);
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  // Show loading while checking permissions
  if (isSuperAdmin === null) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Show access denied if not super-admin
  if (!isSuperAdmin) {
    return (
      <div className="space-y-6">
        <Alert variant="destructive" className="border-2">
          <ShieldAlert className="h-4 w-4" />
          <AlertTitle>Access Denied</AlertTitle>
          <AlertDescription>
            Only super-administrators can access the Database Management page.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-8">
        <div className="space-y-1">
          <h1 className="text-3xl lg:text-4xl font-bold font-headline tracking-tight bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            🗄️ Database Management
          </h1>
          <p className="text-muted-foreground text-sm lg:text-base">
            View statistics and manage your MongoDB database
          </p>
        </div>
        <Button onClick={loadStats} variant="outline" size="sm" disabled={isLoading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Warning Alert */}
      <Alert variant="destructive" className="border-2">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Danger Zone</AlertTitle>
        <AlertDescription>
          The actions on this page are irreversible. Use with extreme caution. Always backup your data before performing any wipe operations.
        </AlertDescription>
      </Alert>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Database Stats */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5 text-primary" />
                Database Statistics
              </CardTitle>
              <CardDescription>
                Overview of all collections in the database
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center items-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : stats && stats.collections.length > 0 ? (
                <>
                  <div className="mb-4 p-4 bg-muted/50 rounded-lg">
                    <div className="text-sm text-muted-foreground">Total Documents</div>
                    <div className="text-3xl font-bold text-primary">
                      {stats.totalDocuments.toLocaleString()}
                    </div>
                  </div>
                  <div className="rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Collection</TableHead>
                          <TableHead className="text-right">Documents</TableHead>
                          <TableHead className="text-right">Size</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {stats.collections.map((collection) => (
                          <TableRow key={collection.name}>
                            <TableCell className="font-medium">
                              {collection.name}
                            </TableCell>
                            <TableCell className="text-right">
                              <Badge variant="secondary">
                                {collection.count.toLocaleString()}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right text-sm text-muted-foreground">
                              {formatBytes(collection.size)}
                            </TableCell>
                            <TableCell className="text-right">
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      setSelectedCollection(collection.name);
                                      setCollectionConfirmation('');
                                    }}
                                  >
                                    <Trash2 className="h-4 w-4 text-destructive" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle className="text-destructive">
                                      Wipe Collection: {collection.name}
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                      This will permanently delete all {collection.count} documents from the{' '}
                                      <strong>{collection.name}</strong> collection.
                                      <br /><br />
                                      Type <strong className="text-foreground">DELETE {collection.name.toUpperCase()}</strong> to confirm:
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <Input
                                    placeholder={`DELETE ${collection.name.toUpperCase()}`}
                                    value={collectionConfirmation}
                                    onChange={(e) => setCollectionConfirmation(e.target.value)}
                                    className="font-mono"
                                  />
                                  <AlertDialogFooter>
                                    <AlertDialogCancel onClick={() => {
                                      setCollectionConfirmation('');
                                      setSelectedCollection(null);
                                    }}>
                                      Cancel
                                    </AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => handleWipeCollection(collection.name)}
                                      disabled={isWiping || collectionConfirmation !== `DELETE ${collection.name.toUpperCase()}`}
                                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    >
                                      {isWiping ? (
                                        <>
                                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                          Wiping...
                                        </>
                                      ) : (
                                        'Wipe Collection'
                                      )}
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No collections found in the database
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Wipe Entire Database */}
        <div className="lg:col-span-1">
          <Card className="border-2 border-destructive">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-destructive">
                <AlertTriangle className="h-5 w-5" />
                Wipe Entire Database
              </CardTitle>
              <CardDescription>
                Permanently delete ALL data from the database
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert variant="destructive">
                <AlertDescription className="text-xs">
                  ⚠️ This action cannot be undone. All collections and documents will be permanently deleted.
                </AlertDescription>
              </Alert>

              <div className="space-y-2">
                <Label htmlFor="confirmation" className="text-sm font-medium">
                  Type <span className="font-mono font-bold">WIPE ALL DATA</span> to confirm
                </Label>
                <Input
                  id="confirmation"
                  placeholder="WIPE ALL DATA"
                  value={confirmationText}
                  onChange={(e) => setConfirmationText(e.target.value)}
                  className="font-mono"
                />
              </div>

              <div className="bg-muted/50 p-3 rounded-lg text-xs space-y-1">
                <div className="font-medium">This will delete:</div>
                <ul className="list-disc list-inside space-y-0.5 text-muted-foreground">
                  <li>All admin accounts</li>
                  <li>All customer data</li>
                  <li>All loan enquiries</li>
                  <li>All bank states</li>
                  <li>Everything else in the database</li>
                </ul>
              </div>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="destructive"
                    className="w-full"
                    disabled={confirmationText !== 'WIPE ALL DATA'}
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Wipe Entire Database
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle className="text-destructive">
                      Final Confirmation
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      You are about to delete EVERYTHING from the database. This includes all admin accounts, and you will need to recreate them.
                      <br /><br />
                      Are you absolutely sure you want to proceed?
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleWipeDatabase}
                      disabled={isWiping}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      {isWiping ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Wiping...
                        </>
                      ) : (
                        'Yes, Wipe Everything'
                      )}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
