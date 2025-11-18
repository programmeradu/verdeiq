"use client";

import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { AppHeader } from "@/components/app/AppHeader";
import { UserIcon, BellIcon, SettingsIcon } from "@/components/icons/CustomIcons";
import { PremiumButton } from "@/components/ui/PremiumButton";
import { CurrencySwitcher } from "@/components/ui/CurrencySwitcher";
import { useUser } from "@/lib/user-context";
import { useSession } from "@/lib/auth-client";
import { useCurrency } from "@/contexts/CurrencyContext";
import { toast } from "sonner";

export default function SettingsPage() {
  const { user, isLoading: isUserLoading, refetchUser } = useUser();
  const { data: session, isPending: isSessionLoading } = useSession();
  const { refreshCurrency } = useCurrency();
  
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [industry, setIndustry] = useState("");
  const [teamSize, setTeamSize] = useState("");
  const [countryCode, setCountryCode] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Notification preferences state
  const [notificationPrefs, setNotificationPrefs] = useState({
    emissionAlerts: true,
    goalAlerts: true,
    leaderboardAlerts: false,
    actionAlerts: true,
    insightAlerts: true,
    complianceAlerts: true,
    systemAlerts: true,
  });
  const [prefsLoading, setPrefsLoading] = useState(false);

  // Load user data when available
  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
      setCompanyName(user.companyName || "");
      setIndustry(user.companyIndustry || "");
      setTeamSize(user.teamSize || "");
      setCountryCode(user.countryCode || "");
    } else if (session?.user) {
      setName(session.user.name || "");
      setEmail(session.user.email || "");
    }
  }, [user, session]);

  // Load notification preferences
  useEffect(() => {
    if (session?.user?.id) {
      fetchNotificationPreferences();
    }
  }, [session?.user?.id]);

  const fetchNotificationPreferences = async () => {
    if (!session?.user?.id) return;

    try {
      setPrefsLoading(true);
      const response = await fetch(
        `/api/notifications/preferences?userId=${session.user.id}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("bearer_token")}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setNotificationPrefs({
          emissionAlerts: data.emissionAlerts ?? true,
          goalAlerts: data.goalAlerts ?? true,
          leaderboardAlerts: data.leaderboardAlerts ?? false,
          actionAlerts: data.actionAlerts ?? true,
          insightAlerts: data.insightAlerts ?? true,
          complianceAlerts: data.complianceAlerts ?? true,
          systemAlerts: data.systemAlerts ?? true,
        });
      }
    } catch (error) {
      console.error("Failed to fetch notification preferences:", error);
    } finally {
      setPrefsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!user?.id) {
      toast.error("User not found");
      return;
    }

    setIsSaving(true);

    try {
      // Save to user table
      const userResponse = await fetch(`/api/users?id=${user.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("bearer_token")}`
        },
        body: JSON.stringify({
          name,
          companyName,
          companyIndustry: industry,
          teamSize,
          countryCode: countryCode || null
        })
      });

      if (!userResponse.ok) {
        const error = await userResponse.json();
        toast.error(error.error || "Failed to save changes");
        return;
      }

      // Save preferences (country)
      const preferencesResponse = await fetch(`/api/users/${user.id}/preferences`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("bearer_token")}`
        },
        body: JSON.stringify({
          countryCode: countryCode || null
        })
      });

      if (!preferencesResponse.ok) {
        const error = await preferencesResponse.json();
        toast.error(error.error || "Failed to save preferences");
        return;
      }

      await refetchUser();
      await refreshCurrency();
      toast.success("Settings saved successfully! ✅");
    } catch (error) {
      console.error("Save error:", error);
      toast.error("Failed to save changes");
    } finally {
      setIsSaving(false);
    }
  };

  const handleNotificationToggle = async (key: keyof typeof notificationPrefs) => {
    if (!session?.user?.id) return;

    const newValue = !notificationPrefs[key];
    
    // Optimistic update
    setNotificationPrefs((prev) => ({
      ...prev,
      [key]: newValue,
    }));

    try {
      const response = await fetch("/api/notifications/preferences", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("bearer_token")}`,
        },
        body: JSON.stringify({
          userId: session.user.id,
          [key]: newValue,
        }),
      });

      if (!response.ok) {
        // Revert on error
        setNotificationPrefs((prev) => ({
          ...prev,
          [key]: !newValue,
        }));
        toast.error("Failed to update notification preferences");
      } else {
        toast.success("Notification preferences updated");
      }
    } catch (error) {
      // Revert on error
      setNotificationPrefs((prev) => ({
        ...prev,
        [key]: !newValue,
      }));
      console.error("Failed to update notification preferences:", error);
      toast.error("Failed to update notification preferences");
    }
  };

  if (isUserLoading || isSessionLoading) {
    return (
      <>
        <AppHeader
          title="Settings"
          subtitle="Manage your account and preferences"
        />
        <div className="flex items-center justify-center py-12">
          <div className="w-12 h-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
        </div>
      </>
    );
  }

  return (
    <>
      <AppHeader
        title="Settings"
        subtitle="Manage your account and preferences"
      />

      {/* Profile Section */}
      <motion.div
        className="glass-strong rounded-xl p-5 mb-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-3 mb-4">
          <UserIcon className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-bold">Profile Information</h2>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Your Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Email</label>
            <input
              type="email"
              value={email}
              disabled
              className="w-full px-4 py-2 bg-muted/50 border border-border rounded-lg text-sm cursor-not-allowed opacity-60"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Email cannot be changed
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Company Name</label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Your Company"
              className="w-full px-4 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Industry</label>
              <select 
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full px-4 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                <option value="">Select industry</option>
                <option value="technology">Technology</option>
                <option value="manufacturing">Manufacturing</option>
                <option value="retail">Retail</option>
                <option value="hospitality">Hospitality</option>
                <option value="healthcare">Healthcare</option>
                <option value="finance">Finance</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Company Size</label>
              <select 
                value={teamSize}
                onChange={(e) => setTeamSize(e.target.value)}
                className="w-full px-4 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                <option value="">Select team size</option>
                <option value="1-10">1-10 employees</option>
                <option value="11-50">11-50 employees</option>
                <option value="51-200">51-200 employees</option>
                <option value="201-500">201-500 employees</option>
                <option value="500+">500+ employees</option>
              </select>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Regional & Currency Preferences */}
      <motion.div
        className="glass-strong rounded-xl p-5 mb-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
      >
        <div className="flex items-center gap-3 mb-4">
          <SettingsIcon className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-bold">Regional Preferences</h2>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Country/Location</label>
            <select 
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              className="w-full px-4 py-2 bg-background border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            >
              <option value="">Select your country</option>
              <optgroup label="Africa">
                <option value="DZ">Algeria</option>
                <option value="AO">Angola</option>
                <option value="EG">Egypt</option>
                <option value="ET">Ethiopia</option>
                <option value="GH">Ghana</option>
                <option value="KE">Kenya</option>
                <option value="MA">Morocco</option>
                <option value="MZ">Mozambique</option>
                <option value="NG">Nigeria</option>
                <option value="ZA">South Africa</option>
                <option value="TZ">Tanzania</option>
                <option value="TN">Tunisia</option>
                <option value="UG">Uganda</option>
                <option value="ZM">Zambia</option>
                <option value="ZW">Zimbabwe</option>
              </optgroup>
              <optgroup label="Asia">
                <option value="AE">United Arab Emirates</option>
                <option value="BD">Bangladesh</option>
                <option value="CN">China</option>
                <option value="ID">Indonesia</option>
                <option value="IL">Israel</option>
                <option value="IN">India</option>
                <option value="IQ">Iraq</option>
                <option value="IR">Iran</option>
                <option value="JP">Japan</option>
                <option value="KR">South Korea</option>
                <option value="KZ">Kazakhstan</option>
                <option value="MY">Malaysia</option>
                <option value="PH">Philippines</option>
                <option value="PK">Pakistan</option>
                <option value="SA">Saudi Arabia</option>
                <option value="SG">Singapore</option>
                <option value="TH">Thailand</option>
                <option value="TR">Turkey</option>
                <option value="TW">Taiwan</option>
                <option value="UZ">Uzbekistan</option>
                <option value="VN">Vietnam</option>
              </optgroup>
              <optgroup label="Europe">
                <option value="AT">Austria</option>
                <option value="BE">Belgium</option>
                <option value="CH">Switzerland</option>
                <option value="CZ">Czech Republic</option>
                <option value="DE">Germany</option>
                <option value="DK">Denmark</option>
                <option value="ES">Spain</option>
                <option value="FI">Finland</option>
                <option value="FR">France</option>
                <option value="GB">United Kingdom</option>
                <option value="GR">Greece</option>
                <option value="HU">Hungary</option>
                <option value="IE">Ireland</option>
                <option value="IT">Italy</option>
                <option value="LU">Luxembourg</option>
                <option value="NL">Netherlands</option>
                <option value="NO">Norway</option>
                <option value="PL">Poland</option>
                <option value="PT">Portugal</option>
                <option value="RO">Romania</option>
                <option value="SE">Sweden</option>
              </optgroup>
              <optgroup label="North America">
                <option value="CA">Canada</option>
                <option value="MX">Mexico</option>
                <option value="US">United States</option>
              </optgroup>
              <optgroup label="Oceania">
                <option value="AU">Australia</option>
                <option value="NZ">New Zealand</option>
              </optgroup>
              <optgroup label="South America">
                <option value="AR">Argentina</option>
                <option value="BO">Bolivia</option>
                <option value="BR">Brazil</option>
                <option value="CL">Chile</option>
                <option value="CO">Colombia</option>
                <option value="EC">Ecuador</option>
                <option value="PE">Peru</option>
                <option value="PY">Paraguay</option>
                <option value="UY">Uruguay</option>
                <option value="VE">Venezuela</option>
              </optgroup>
            </select>
            <p className="text-xs text-muted-foreground mt-1">
              Used for energy pricing, compliance requirements, and regional data
            </p>
          </div>

          <div>
            <CurrencySwitcher variant="full" />
            <p className="text-xs text-muted-foreground mt-1">
              All prices and costs will be displayed in this currency. Changes take effect immediately across all pages.
            </p>
          </div>
        </div>

        <PremiumButton 
          size="sm" 
          className="mt-4 text-xs"
          onClick={handleSave}
          disabled={isSaving}
        >
          {isSaving ? "Saving..." : "Save Changes"}
        </PremiumButton>
      </motion.div>

      {/* Notifications */}
      <motion.div
        id="notifications"
        className="glass-strong rounded-xl p-5 mb-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="flex items-center gap-3 mb-4">
          <BellIcon className="w-5 h-5 text-primary" />
          <h2 className="text-lg font-bold">Notifications</h2>
        </div>
        
        {prefsLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="w-8 h-8 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
          </div>
        ) : (
          <div className="space-y-3">
            {[
              { key: "emissionAlerts" as const, label: "Emission entry notifications", description: "Get notified when emissions data is recorded" },
              { key: "goalAlerts" as const, label: "Goal achievement alerts", description: "Celebrate when you reach sustainability milestones" },
              { key: "leaderboardAlerts" as const, label: "Leaderboard position changes", description: "Track your ranking on the leaderboard" },
              { key: "actionAlerts" as const, label: "Green action completions", description: "Get alerts when you complete green actions" },
              { key: "insightAlerts" as const, label: "AI insights available", description: "Be notified when new AI insights are ready" },
              { key: "complianceAlerts" as const, label: "Compliance requirement alerts", description: "Stay informed about compliance deadlines" },
              { key: "systemAlerts" as const, label: "System alerts", description: "Important system updates and announcements" }
            ].map((item, i) => (
              <div key={i} className="flex items-start justify-between p-3 rounded-lg bg-muted/30">
                <div className="flex-1 pr-4">
                  <span className="text-sm font-medium block">{item.label}</span>
                  <span className="text-xs text-muted-foreground">{item.description}</span>
                </div>
                <button
                  onClick={() => handleNotificationToggle(item.key)}
                  className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 ${
                    notificationPrefs[item.key] ? "bg-primary" : "bg-muted"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                      notificationPrefs[item.key] ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Danger Zone */}
      <motion.div
        className="glass-strong rounded-xl p-5 border-2 border-destructive/20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h2 className="text-lg font-bold mb-4 text-destructive">Danger Zone</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Once you delete your account, there is no going back. Please be certain.
        </p>
        <PremiumButton variant="outline" size="sm" className="text-xs border-destructive text-destructive hover:bg-destructive hover:text-white">
          Delete Account
        </PremiumButton>
      </motion.div>
    </>
  );
}