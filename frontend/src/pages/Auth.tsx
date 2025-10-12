import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { auth, db } from "@/config/firebase";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  updateProfile
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

export default function Auth() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  // Login Form State
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register Form State
  const [registerName, setRegisterName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("");
  const [organization, setOrganization] = useState("");
  const [location, setLocation] = useState("");
  const [capacity, setCapacity] = useState("");
  const [phone, setPhone] = useState("");

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, loginEmail, loginPassword);
      const idToken = await userCredential.user.getIdToken();
      
      // Don't store in localStorage - let session handle it
      console.log("✅ Login successful for:", userCredential.user.email);
      
      toast({ 
        title: "Success", 
        description: `Welcome back!` 
      });
      
      navigate("/profile");
    } catch (error: any) {
      console.error("❌ Login error:", error);
      
      let errorMessage = "Invalid credentials";
      if (error.code === "auth/user-not-found") {
        errorMessage = "No account found with this email";
      } else if (error.code === "auth/wrong-password") {
        errorMessage = "Incorrect password";
      } else if (error.code === "auth/invalid-email") {
        errorMessage = "Invalid email format";
      } else if (error.code === "auth/too-many-requests") {
        errorMessage = "Too many failed attempts. Try again later";
      }
      
      toast({
        title: "Login Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Validation
    if (registerPassword !== confirmPassword) {
      toast({ 
        title: "Error", 
        description: "Passwords don't match", 
        variant: "destructive" 
      });
      return;
    }

    if (registerPassword.length < 6) {
      toast({ 
        title: "Error", 
        description: "Password must be at least 6 characters", 
        variant: "destructive" 
      });
      return;
    }

    if (!role || !organization || !location || !capacity) {
      toast({ 
        title: "Error", 
        description: "Please fill all required fields", 
        variant: "destructive" 
      });
      return;
    }

    setIsLoading(true);
    try {
      console.log("📝 Creating user account...");
      
      // Create Firebase Auth user
      const userCredential = await createUserWithEmailAndPassword(
        auth, 
        registerEmail, 
        registerPassword
      );
      const user = userCredential.user;
      
      console.log("✅ User created:", user.uid);
      
      // Update display name
      await updateProfile(user, { displayName: registerName });
      console.log("✅ Display name updated");

      // Save profile to Firestore - use 'users' collection to match backend
      const profileData = {
        name: registerName,
        email: registerEmail,
        role,
        organization,
        location,
        capacity: parseInt(capacity) || 0,
        phone,
        preferences: {
          emailNotifications: true,
          weeklyReports: true,
          anomalyAlerts: true
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await setDoc(doc(db, "users", user.uid), profileData);
      console.log("✅ Profile saved to Firestore");

      toast({ 
        title: "Success", 
        description: "Account created successfully!" 
      });
      
      // Navigate to profile page
      navigate("/profile");
      
    } catch (error: any) {
      console.error("❌ Registration error:", error);
      
      let errorMessage = "Failed to register";
      if (error.code === "auth/email-already-in-use") {
        errorMessage = "Email already registered. Please login instead";
      } else if (error.code === "auth/invalid-email") {
        errorMessage = "Invalid email format";
      } else if (error.code === "auth/weak-password") {
        errorMessage = "Password is too weak";
      } else if (error.code === "auth/operation-not-allowed") {
        errorMessage = "Email/password accounts are not enabled";
      }
      
      toast({
        title: "Registration Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-background via-card to-background" />
      <Card className="w-full max-w-md glass-card animate-scale-in relative z-10">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Activity className="h-12 w-12 text-primary animate-pulse" />
          </div>
          <CardTitle className="text-2xl gradient-text">CarbonTrackAI</CardTitle>
          <CardDescription>Real-Time Carbon & Emission Monitoring</CardDescription>
        </CardHeader>

        <CardContent>
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="register">Register</TabsTrigger>
            </TabsList>

            {/* LOGIN TAB */}
            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="login-email">Email</Label>
                  <Input 
                    id="login-email"
                    type="email" 
                    placeholder="you@example.com"
                    value={loginEmail} 
                    onChange={(e) => setLoginEmail(e.target.value)} 
                    disabled={isLoading}
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="login-password">Password</Label>
                  <Input 
                    id="login-password"
                    type="password" 
                    placeholder="••••••••"
                    value={loginPassword} 
                    onChange={(e) => setLoginPassword(e.target.value)} 
                    disabled={isLoading}
                    required 
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Logging in...
                    </>
                  ) : (
                    "Login"
                  )}
                </Button>
              </form>
            </TabsContent>

            {/* REGISTER TAB */}
            <TabsContent value="register">
              <form onSubmit={handleRegister} className="space-y-4 mt-4">
                <div className="space-y-2">
                  <Label htmlFor="register-name">Full Name</Label>
                  <Input 
                    id="register-name"
                    placeholder="John Doe"
                    value={registerName} 
                    onChange={(e) => setRegisterName(e.target.value)} 
                    disabled={isLoading}
                    required 
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="register-email">Email</Label>
                  <Input 
                    id="register-email"
                    type="email" 
                    placeholder="you@example.com"
                    value={registerEmail} 
                    onChange={(e) => setRegisterEmail(e.target.value)} 
                    disabled={isLoading}
                    required 
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="role">Role</Label>
                  <select 
                    id="role"
                    className="w-full border rounded-md p-2 bg-background" 
                    value={role} 
                    onChange={(e) => setRole(e.target.value)} 
                    disabled={isLoading}
                    required
                  >
                    <option value="">Select Role</option>
                    <option value="Plant Owner">Plant Owner</option>
                    <option value="Plant Manager">Plant Manager</option>
                    <option value="Operator">Operator</option>
                    <option value="Analyst">Analyst</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="organization">Organization</Label>
                  <select 
                    id="organization"
                    className="w-full border rounded-md p-2 bg-background" 
                    value={organization} 
                    onChange={(e) => setOrganization(e.target.value)} 
                    disabled={isLoading}
                    required
                  >
                    <option value="">Select Organization</option>
                    <option value="Green Energy Corp">Green Energy Corp</option>
                    <option value="EcoGrid Solutions">EcoGrid Solutions</option>
                    <option value="SustainTech Pvt Ltd">SustainTech Pvt Ltd</option>
                    <option value="CarbonSmart Systems">CarbonSmart Systems</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <select 
                    id="location"
                    className="w-full border rounded-md p-2 bg-background" 
                    value={location} 
                    onChange={(e) => setLocation(e.target.value)} 
                    disabled={isLoading}
                    required
                  >
                    <option value="">Select Location</option>
                    <option value="Mumbai, India">Mumbai, India</option>
                    <option value="Bangalore, India">Bangalore, India</option>
                    <option value="Hyderabad, India">Hyderabad, India</option>
                    <option value="Delhi, India">Delhi, India</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="capacity">Plant Capacity (kW)</Label>
                  <select 
                    id="capacity"
                    className="w-full border rounded-md p-2 bg-background" 
                    value={capacity} 
                    onChange={(e) => setCapacity(e.target.value)} 
                    disabled={isLoading}
                    required
                  >
                    <option value="">Select Capacity</option>
                    <option value="100">100 kW</option>
                    <option value="500">500 kW</option>
                    <option value="1000">1 MW</option>
                    <option value="5000">5 MW</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input 
                    id="phone"
                    type="tel" 
                    placeholder="+91 98765 43210" 
                    value={phone} 
                    onChange={(e) => setPhone(e.target.value)} 
                    disabled={isLoading}
                    required 
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="register-password">Password</Label>
                  <Input 
                    id="register-password"
                    type="password" 
                    placeholder="••••••••"
                    value={registerPassword} 
                    onChange={(e) => setRegisterPassword(e.target.value)} 
                    disabled={isLoading}
                    required 
                    minLength={6}
                  />
                  <p className="text-xs text-muted-foreground">
                    Minimum 6 characters
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirm Password</Label>
                  <Input 
                    id="confirm-password"
                    type="password" 
                    placeholder="••••••••"
                    value={confirmPassword} 
                    onChange={(e) => setConfirmPassword(e.target.value)} 
                    disabled={isLoading}
                    required 
                  />
                </div>

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating Account...
                    </>
                  ) : (
                    "Create Account"
                  )}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}