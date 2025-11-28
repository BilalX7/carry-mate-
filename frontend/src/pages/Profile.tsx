import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { motion } from "framer-motion";
import { Star, Shield, Leaf, Package, Edit, MapPin, Calendar, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { profileApi } from "@/lib/api";
import { toast } from "sonner";

const Profile = () => {
  const navigate = useNavigate();
  const { user: authUser, isAuthenticated, loading: authLoading, refreshUser } = useAuth();
  const [profileData, setProfileData] = useState<{
    user: typeof authUser;
    stats: {
      totalTrips: number;
      totalRequests: number;
      completedDeliveries: number;
      rating: number;
    };
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({
    firstName: "",
    lastName: "",
    phoneNumber: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await profileApi.get();
      setProfileData(data);
      setEditFormData({
        firstName: data.user.firstName || "",
        lastName: data.user.lastName || "",
        phoneNumber: data.user.phoneNumber || "",
      });
    } catch (error) {
      console.error("Profile fetch error:", error);
      const errorMessage = error instanceof Error ? error.message : "Failed to load profile";
      setError(errorMessage);
      toast.error(errorMessage);
      // If it's an auth error, redirect to login
      if (error instanceof Error && (error.message.includes("auth") || error.message.includes("401") || error.message.includes("403"))) {
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    if (!authLoading) {
      if (!isAuthenticated || !authUser) {
        navigate("/login");
        return;
      }
      fetchProfile();
    }
  }, [authLoading, isAuthenticated, authUser, navigate, fetchProfile]);

  const handleEditProfile = async () => {
    try {
      setSaving(true);
      const response = await profileApi.update(editFormData);
      setProfileData((prev) => prev ? { ...prev, user: response.user } : null);
      // Update auth context user
      await refreshUser();
      toast.success("Profile updated successfully!");
      setEditDialogOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (authLoading) {
    return (
      <div className="container mx-auto px-4 pt-32 pb-20">
        <div className="max-w-4xl mx-auto flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !authUser) {
    return null;
  }

  // Use profileData if available, otherwise use authUser with default stats
  const user = profileData?.user || authUser;
  const stats = profileData?.stats || {
    totalTrips: 0,
    totalRequests: 0,
    completedDeliveries: 0,
    rating: 0,
  };
  const displayName = user.firstName && user.lastName
    ? `${user.firstName} ${user.lastName}`
    : user.firstName || user.email.split("@")[0];
  const initials = (user.firstName?.[0] || user.email[0].toUpperCase()) + (user.lastName?.[0] || "");

  const statsCards = [
    { label: "Trips", value: stats.totalTrips, icon: Package },
    { label: "Rating", value: stats.rating.toFixed(1), icon: Star },
    { label: "Deliveries", value: stats.completedDeliveries, icon: Package },
  ];

  const memberSince = user._id ? new Date(parseInt(user._id.substring(0, 8), 16) * 1000).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : "Recently";

  return (
    <div className="container mx-auto px-4 pt-32 pb-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-4xl mx-auto"
      >
        {/* Error Message */}
        {error && !loading && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-2xl p-4 mb-6">
            <p className="text-destructive text-sm">
              {error}. Using basic profile information.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={() => {
                setError(null);
                fetchProfile();
              }}
            >
              Retry
            </Button>
          </div>
        )}

        {/* Loading Indicator */}
        {loading && (
          <div className="bg-card rounded-3xl p-8 shadow-card mb-8 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-primary mr-2" />
            <span className="text-muted-foreground">Loading profile...</span>
          </div>
        )}

        {/* Profile Header */}
        <div className="bg-card rounded-3xl p-8 shadow-card mb-8">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="bg-gradient-hero text-primary-foreground w-24 h-24 rounded-2xl flex items-center justify-center font-bold text-3xl">
              {initials}
            </div>
            
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold text-foreground">
                  {displayName}
                </h1>
                <Badge className="bg-accent text-accent-foreground">
                  <Shield className="w-3 h-3 mr-1" />
                  Verified
                </Badge>
              </div>
              
              <p className="text-muted-foreground mb-3">{user.email}</p>
              
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                {user.phoneNumber && (
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {user.phoneNumber}
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  Member since {memberSince}
                </div>
              </div>
            </div>

            <Button 
              className="rounded-xl"
              onClick={() => setEditDialogOpen(true)}
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit Profile
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {statsCards.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 * index, duration: 0.5 }}
              className="bg-card rounded-2xl p-6 shadow-card text-center"
            >
              <div className="bg-gradient-hero p-3 rounded-xl inline-block mb-3">
                <stat.icon className="w-6 h-6 text-primary-foreground" />
              </div>
              <div className="text-3xl font-bold text-foreground mb-1">
                {stat.value}
              </div>
              <div className="text-sm text-muted-foreground">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Eco Badge */}
        {stats.completedDeliveries > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="bg-gradient-to-r from-accent/10 to-accent/5 border-2 border-accent/20 rounded-2xl p-6 mb-8"
          >
            <div className="flex items-center gap-4">
              <div className="bg-accent/20 p-3 rounded-xl">
                <Leaf className="w-8 h-8 text-accent" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-1">
                  Eco-Friendly Champion
                </h3>
                <p className="text-muted-foreground">
                  You've completed {stats.completedDeliveries} delivery{stats.completedDeliveries !== 1 ? 'ies' : ''} with CarryMate!
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Activity Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="bg-card rounded-3xl p-8 shadow-card"
        >
          <h2 className="text-2xl font-bold text-foreground mb-6">
            Activity Summary
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-muted/50 rounded-xl">
              <div>
                <p className="font-semibold text-foreground">Total Trips</p>
                <p className="text-sm text-muted-foreground">Traveler trips created</p>
              </div>
              <div className="text-2xl font-bold text-primary">{stats.totalTrips}</div>
            </div>
            <div className="flex items-center justify-between p-4 bg-muted/50 rounded-xl">
              <div>
                <p className="font-semibold text-foreground">Package Requests</p>
                <p className="text-sm text-muted-foreground">Requests you've made</p>
              </div>
              <div className="text-2xl font-bold text-primary">{stats.totalRequests}</div>
            </div>
            <div className="flex items-center justify-between p-4 bg-muted/50 rounded-xl">
              <div>
                <p className="font-semibold text-foreground">Completed Deliveries</p>
                <p className="text-sm text-muted-foreground">Successfully completed</p>
              </div>
              <div className="text-2xl font-bold text-primary">{stats.completedDeliveries}</div>
            </div>
            {stats.rating > 0 && (
              <div className="flex items-center justify-between p-4 bg-muted/50 rounded-xl">
                <div>
                  <p className="font-semibold text-foreground">Average Rating</p>
                  <p className="text-sm text-muted-foreground">Based on reviews</p>
                </div>
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                  <span className="text-2xl font-bold text-primary">{stats.rating.toFixed(1)}</span>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>

      {/* Edit Profile Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Profile</DialogTitle>
            <DialogDescription>
              Update your profile information. Click save when you're done.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="firstName">First Name</Label>
              <Input
                id="firstName"
                value={editFormData.firstName}
                onChange={(e) => setEditFormData({ ...editFormData, firstName: e.target.value })}
                placeholder="Enter your first name"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="lastName">Last Name</Label>
              <Input
                id="lastName"
                value={editFormData.lastName}
                onChange={(e) => setEditFormData({ ...editFormData, lastName: e.target.value })}
                placeholder="Enter your last name"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="phoneNumber">Phone Number</Label>
              <Input
                id="phoneNumber"
                value={editFormData.phoneNumber}
                onChange={(e) => setEditFormData({ ...editFormData, phoneNumber: e.target.value })}
                placeholder="Enter your phone number"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditDialogOpen(false)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button onClick={handleEditProfile} disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save changes"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Profile;
