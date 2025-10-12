import { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { User, Building, MapPin, Zap, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Progress } from "@/components/ui/progress";
import { useProfile } from "@/hooks/useProfile";

export default function ProfilePage() {
  const { toast } = useToast();
  const { profile, loading, error, updateProfile } = useProfile();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "",
    organization: "",
    location: "",
    capacity: "",
    phone: "",
    preferences: {
      emailNotifications: false,
      weeklyReports: false,
      anomalyAlerts: false,
    },
  });
  const [updating, setUpdating] = useState(false);

  // Sync profile to form
  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || "",
        email: profile.email || "",
        role: profile.role || "",
        organization: profile.organization || "",
        location: profile.location || "",
        capacity: profile.capacity?.toString() || "",
        phone: profile.phone || "",
        preferences: {
          emailNotifications: profile.preferences?.emailNotifications || false,
          weeklyReports: profile.preferences?.weeklyReports || false,
          anomalyAlerts: profile.preferences?.anomalyAlerts || false,
        },
      });
    }
  }, [profile]);

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handlePrefChange = (field: keyof typeof formData.preferences, value: boolean) => {
    setFormData((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, [field]: value },
    }));
  };

  const handleSave = async () => {
    try {
      setUpdating(true);
      await updateProfile({
        ...formData,
        capacity: Number(formData.capacity),
      });
      toast({
        title: "Profile Updated",
        description: "Your profile has been successfully updated",
      });
    } catch {
      toast({
        title: "Update Failed",
        description: "Something went wrong while updating your profile",
      });
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <div className="text-center mt-20">Loading...</div>;
  if (error) return <div className="text-center mt-20 text-red-500">{error}</div>;

  const profileCompletion = 85; // static

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 gradient-text">Profile Settings</h1>
          <p className="text-muted-foreground">Manage your account information</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Summary */}
          <div className="space-y-6">
            <Card className="glass-card">
              <CardContent className="pt-6 text-center">
                <Avatar className="w-24 h-24 mx-auto">
                  <AvatarFallback className="text-2xl bg-gradient-primary">
                    {formData.name.split(" ").map((n) => n[0]).join("")}
                  </AvatarFallback>
                </Avatar>
                <h3 className="text-xl font-bold">{formData.name}</h3>
                <p className="text-sm text-muted-foreground">{formData.role}</p>
                <Button variant="outline" size="sm" className="w-full mt-2">
                  <User className="mr-2 h-4 w-4" />
                  Change Avatar
                </Button>
              </CardContent>
            </Card>

            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-sm">Profile Completion</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Progress value={profileCompletion} className="h-2" />
                <p className="text-xs text-muted-foreground">{profileCompletion}% complete</p>
                <p className="text-xs text-muted-foreground">Add your phone number to reach 100%</p>
              </CardContent>
            </Card>
          </div>

          {/* Profile Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Personal Info */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>Update your basic details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleChange("name", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleChange("email", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="role">Role</Label>
                    <Input
                      id="role"
                      value={formData.role}
                      onChange={(e) => handleChange("role", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => handleChange("phone", e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Organization Info */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle>Organization Details</CardTitle>
                <CardDescription>Information about your power plant</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="organization">
                      <Building className="inline h-4 w-4 mr-2" />
                      Organization Name
                    </Label>
                    <Input
                      id="organization"
                      value={formData.organization}
                      onChange={(e) => handleChange("organization", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">
                      <MapPin className="inline h-4 w-4 mr-2" />
                      Location
                    </Label>
                    <Input
                      id="location"
                      value={formData.location}
                      onChange={(e) => handleChange("location", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="capacity">
                      <Zap className="inline h-4 w-4 mr-2" />
                      Rated Capacity (MW)
                    </Label>
                    <Input
                      id="capacity"
                      type="number"
                      value={formData.capacity}
                      onChange={(e) => handleChange("capacity", e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Preferences */}
            <Card className="glass-card">
              <CardHeader>
                <CardTitle>Preferences</CardTitle>
                <CardDescription>Customize your experience</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {(["emailNotifications", "weeklyReports", "anomalyAlerts"] as const).map((pref) => (
                  <div
                    key={pref}
                    className="flex items-center justify-between p-4 rounded-lg bg-card/50 border border-border/50"
                  >
                    <div className="capitalize">
                      <p className="font-medium">{pref.replace(/([A-Z])/g, " $1")}</p>
                      <p className="text-sm text-muted-foreground">Enable {pref}</p>
                    </div>
                    <input
                      type="checkbox"
                      checked={formData.preferences[pref]}
                      onChange={(e) => handlePrefChange(pref, e.target.checked)}
                      className="w-5 h-5"
                    />
                  </div>
                ))}
              </CardContent>
            </Card>

            <div className="flex justify-end">
              <Button onClick={handleSave} size="lg" disabled={updating}>
                <Save className="mr-2 h-5 w-5" />
                {updating ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
