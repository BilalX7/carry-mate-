import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Plane, Package, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";

const ChooseRole = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    navigate("/login");
    return null;
  }

  return (
    <div className="container mx-auto px-4 pt-32 pb-20">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-4xl mx-auto"
      >
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Welcome to CarryMate!
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Choose how you'd like to use CarryMate. You can always add the other option later.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Traveler Option */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="bg-card rounded-3xl p-8 shadow-card hover:shadow-lg transition-shadow"
          >
            <div className="flex flex-col items-center text-center h-full">
              <div className="inline-block bg-gradient-hero p-6 rounded-2xl mb-6">
                <Plane className="w-12 h-12 text-primary-foreground" />
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-3">
                Register as Traveler
              </h2>
              <p className="text-muted-foreground mb-6 flex-grow">
                Turn your travel plans into income by carrying packages for others. 
                Set your travel dates, destination, and compensation preferences.
              </p>
              <Button
                size="lg"
                className="w-full rounded-xl"
                onClick={() => navigate("/register-traveler")}
              >
                Become a Traveler
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          </motion.div>

          {/* Requester Option */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="bg-card rounded-3xl p-8 shadow-card hover:shadow-lg transition-shadow"
          >
            <div className="flex flex-col items-center text-center h-full">
              <div className="inline-block bg-gradient-hero p-6 rounded-2xl mb-6">
                <Package className="w-12 h-12 text-primary-foreground" />
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-3">
                Register as Requester
              </h2>
              <p className="text-muted-foreground mb-6 flex-grow">
                Send packages across borders affordably. Create package requests 
                and get matched with travelers going to your destination.
              </p>
              <Button
                size="lg"
                className="w-full rounded-xl"
                onClick={() => navigate("/register-requester")}
              >
                Send Packages
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="text-center mt-8"
        >
          <Button
            variant="ghost"
            onClick={() => navigate("/profile")}
            className="text-muted-foreground"
          >
            Skip for now
          </Button>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default ChooseRole;

