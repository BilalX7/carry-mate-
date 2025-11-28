import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { motion } from "framer-motion";
import { Plane, Upload, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { travelersApi } from "@/lib/api";

const RegisterTraveler = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [formData, setFormData] = useState({
    currentCountry: "",
    destinationCountry: "",
    travelDateFrom: "",
    travelDateTo: "",
    maxSize: "",
    maxWeight: "",
    compensation: "",
    spacePhoto: null as File | null,
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.error("Please login first");
      navigate("/login");
      return;
    }

    // Validate dates
    if (new Date(formData.travelDateFrom) >= new Date(formData.travelDateTo)) {
      toast.error("Travel end date must be after start date");
      return;
    }

    try {
      setLoading(true);

      // Convert maxSize to the expected format
      const sizeMap: { [key: string]: "small" | "medium" | "large" } = {
        small: "small",
        medium: "medium",
        large: "large",
      };

      // Parse size from input (e.g., "30x20x10" or "small")
      let maxSize: "small" | "medium" | "large" = "medium";
      const sizeInput = formData.maxSize.toLowerCase();
      if (sizeInput.includes("small") || sizeInput.includes("s")) {
        maxSize = "small";
      } else if (sizeInput.includes("large") || sizeInput.includes("l")) {
        maxSize = "large";
      } else {
        // Try to determine from dimensions
        const dimensions = sizeInput.match(/(\d+)/g);
        if (dimensions && dimensions.length >= 3) {
          const volume =
            parseInt(dimensions[0]) *
            parseInt(dimensions[1]) *
            parseInt(dimensions[2]);
          if (volume < 10000) maxSize = "small";
          else if (volume > 50000) maxSize = "large";
          else maxSize = "medium";
        }
      }

      await travelersApi.create({
        currentCountry: formData.currentCountry,
        destinationCountry: formData.destinationCountry,
        travelDateFrom: formData.travelDateFrom,
        travelDateTo: formData.travelDateTo,
        maxSize: maxSize,
        maxWeight: parseFloat(formData.maxWeight),
        compensation: parseFloat(formData.compensation),
        spacePhoto: formData.spacePhoto || undefined,
      });

      toast.success("Traveler registration submitted successfully!");
      setTimeout(() => navigate("/matching"), 1500);
    } catch (error) {
      console.error("Error creating traveler:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to submit registration. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const countries = [
    "United States",
    "United Kingdom",
    "Canada",
    "Australia",
    "Germany",
    "France",
    "Japan",
    "China",
    "India",
    "Brazil",
    "Mexico",
    "Spain",
    "Italy",
    "Netherlands",
    "Sweden",
    "Norway",
    "Denmark",
    "Switzerland",
    "Belgium",
    "Austria",
    "Poland",
    "Portugal",
    "Greece",
    "Turkey",
    "South Korea",
    "Singapore",
    "Thailand",
    "Malaysia",
    "Indonesia",
    "Philippines",
    "New Zealand",
    "South Africa",
    "Argentina",
    "Chile",
    "Lebanon",
  ];

  return (
    <div className="container mx-auto px-4 pt-32 pb-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-2xl mx-auto"
      >
        <div className="text-center mb-8">
          <div className="inline-block bg-gradient-hero p-4 rounded-2xl mb-4">
            <Plane className="w-10 h-10 text-primary-foreground" />
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-2">
            Register as Traveler
          </h1>
          <p className="text-lg text-muted-foreground">
            Turn your travel plans into income
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="bg-card rounded-3xl p-8 shadow-card"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="currentCountry">Current Country</Label>
                <Select
                  value={formData.currentCountry}
                  onValueChange={(value) =>
                    setFormData({ ...formData, currentCountry: value })
                  }
                  required
                >
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Select country" />
                  </SelectTrigger>
                  <SelectContent>
                    {countries.map((country) => (
                      <SelectItem key={country} value={country}>
                        {country}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="destinationCountry">Destination Country</Label>
                <Select
                  value={formData.destinationCountry}
                  onValueChange={(value) =>
                    setFormData({ ...formData, destinationCountry: value })
                  }
                  required
                >
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Select country" />
                  </SelectTrigger>
                  <SelectContent>
                    {countries.map((country) => (
                      <SelectItem key={country} value={country}>
                        {country}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="travelDateFrom">Travel Date (From)</Label>
                <Input
                  id="travelDateFrom"
                  type="date"
                  className="rounded-xl"
                  value={formData.travelDateFrom}
                  onChange={(e) =>
                    setFormData({ ...formData, travelDateFrom: e.target.value })
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="travelDateTo">Travel Date (To)</Label>
                <Input
                  id="travelDateTo"
                  type="date"
                  className="rounded-xl"
                  value={formData.travelDateTo}
                  onChange={(e) =>
                    setFormData({ ...formData, travelDateTo: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="maxSize">Max Package Size</Label>
                <Select
                  value={formData.maxSize}
                  onValueChange={(value) =>
                    setFormData({ ...formData, maxSize: value })
                  }
                  required
                >
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Select size" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="small">Small (up to 10cm)</SelectItem>
                    <SelectItem value="medium">Medium (10-50cm)</SelectItem>
                    <SelectItem value="large">Large (50cm+)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="maxWeight">Max Package Weight (kg)</Label>
                <Input
                  id="maxWeight"
                  type="number"
                  placeholder="e.g., 5"
                  className="rounded-xl"
                  value={formData.maxWeight}
                  onChange={(e) =>
                    setFormData({ ...formData, maxWeight: e.target.value })
                  }
                  min="0.1"
                  step="0.1"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="spacePhoto">Space Photo (Optional)</Label>
              <div className="relative">
                <Input
                  id="spacePhoto"
                  type="file"
                  accept="image/*"
                  className="rounded-xl"
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      spacePhoto: e.target.files?.[0] || null,
                    })
                  }
                />
                <Upload className="absolute right-3 top-3 w-5 h-5 text-muted-foreground pointer-events-none" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="compensation">Desired Compensation ($)</Label>
              <Input
                id="compensation"
                type="number"
                placeholder="e.g., 50"
                className="rounded-xl"
                value={formData.compensation}
                onChange={(e) =>
                  setFormData({ ...formData, compensation: e.target.value })
                }
                min="0"
                step="0.01"
                required
              />
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full rounded-xl"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                "Submit Registration"
              )}
            </Button>
          </form>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default RegisterTraveler;
