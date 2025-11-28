import { motion } from "framer-motion";
import { Target, Eye, Plane, Package, Shield, Users } from "lucide-react";

const About = () => {
  const features = [
    {
      icon: Plane,
      title: "For Travelers",
      description: "Turn empty luggage space into income while helping others",
    },
    {
      icon: Package,
      title: "For Senders",
      description: "Affordable, fast delivery through trusted travelers",
    },
    {
      icon: Shield,
      title: "Secure & Safe",
      description: "Verified users and secure payment protection",
    },
    {
      icon: Users,
      title: "Community Driven",
      description: "Join a global network of trusted members",
    },
  ];

  return (
    <div className="container mx-auto px-4 pt-32 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-4xl mx-auto"
        >
          {/* Hero Section */}
          <div className="text-center mb-16">
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              className="inline-block mb-6"
            >
              <div className="bg-gradient-hero p-6 rounded-3xl shadow-card inline-block">
                <Plane className="w-16 h-16 text-primary-foreground" />
              </div>
            </motion.div>
            
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              About CarryMate
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Connecting travelers and senders to create a more sustainable and affordable delivery network
            </p>
          </div>

          {/* Mission & Vision */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="bg-card rounded-3xl p-8 shadow-card"
            >
              <div className="bg-gradient-hero p-3 rounded-xl inline-block mb-4">
                <Target className="w-8 h-8 text-primary-foreground" />
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-3">
                Our Mission
              </h2>
              <p className="text-muted-foreground">
                To revolutionize cross-border delivery by leveraging existing travel routes, 
                making shipping more affordable, faster, and environmentally friendly while 
                creating income opportunities for travelers.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="bg-card rounded-3xl p-8 shadow-card"
            >
              <div className="bg-gradient-hero p-3 rounded-xl inline-block mb-4">
                <Eye className="w-8 h-8 text-primary-foreground" />
              </div>
              <h2 className="text-2xl font-bold text-foreground mb-3">
                Our Vision
              </h2>
              <p className="text-muted-foreground">
                A world where every journey contributes to connecting people and communities, 
                where travelers become trusted delivery partners, and where sustainable shipping 
                is accessible to everyone, everywhere.
              </p>
            </motion.div>
          </div>

          {/* How It Works */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="bg-card rounded-3xl p-8 shadow-card mb-16"
          >
            <h2 className="text-3xl font-bold text-foreground mb-6 text-center">
              How CarryMate Works
            </h2>
            
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="bg-gradient-hero text-primary-foreground w-10 h-10 rounded-full flex items-center justify-center font-bold flex-shrink-0">
                  1
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">
                    Register & Verify
                  </h3>
                  <p className="text-muted-foreground">
                    Sign up as a traveler or requester and complete our verification process for trust and security.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="bg-gradient-hero text-primary-foreground w-10 h-10 rounded-full flex items-center justify-center font-bold flex-shrink-0">
                  2
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">
                    Match & Connect
                  </h3>
                  <p className="text-muted-foreground">
                    Our smart matching system connects travelers with package requests based on routes, dates, and preferences.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="bg-gradient-hero text-primary-foreground w-10 h-10 rounded-full flex items-center justify-center font-bold flex-shrink-0">
                  3
                </div>
                <div>
                  <h3 className="font-semibold text-foreground mb-1">
                    Deliver & Earn
                  </h3>
                  <p className="text-muted-foreground">
                    Complete the delivery safely and securely. Travelers earn compensation while senders save on shipping costs.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + index * 0.1, duration: 0.5 }}
                className="bg-card rounded-2xl p-6 shadow-card"
              >
                <div className="bg-gradient-hero p-3 rounded-xl inline-block mb-4">
                  <feature.icon className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-muted-foreground">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
  );
};

export default About;
