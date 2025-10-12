import { Link } from "react-router-dom";
import { Activity, Linkedin, Twitter, Github } from "lucide-react";

const teamMembers = [
  { name: "Khushal L", role: "Developer", linkedin: "#" },
  { name: "Harish Gowda J", role: "Developer", linkedin: "#" },
  { name: "Jayanth K J", role: "Developer", linkedin: "#" },
  { name: "Adithya S A", role: "Developer", linkedin: "#" },
];

export const Footer = () => {
  return (
    <footer className="relative mt-20 border-t border-border/50 bg-gradient-to-b from-card/30 to-card/50 backdrop-blur-md">
      <div className="absolute inset-0 bg-gradient-primary opacity-5 pointer-events-none" />
      <div className="container mx-auto px-4 py-16 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand Section */}
          <div className="col-span-1">
            <div className="flex items-center gap-2 mb-6 group">
              <div className="p-2 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                <Activity className="h-6 w-6 text-primary" />
              </div>
              <span className="text-xl font-bold gradient-text">CarbonTrackAI</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed mb-4">
              Real-Time Carbon & Emission Monitoring for Thermal Power Plants
            </p>
            <p className="text-xs text-muted-foreground/60">
              Empowering sustainable operations through intelligent monitoring
            </p>
          </div>

          {/* Quick Links */}
          <div className="col-span-1">
            <h4 className="font-semibold mb-6 text-foreground">Quick Links</h4>
            <ul className="space-y-3">
              <li>
                <Link to="/" className="text-sm text-muted-foreground hover:text-primary transition-all hover:translate-x-1 inline-block group">
                  <span className="relative">
                    Home
                    <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full" />
                  </span>
                </Link>
              </li>
              <li>
                <Link to="/trends" className="text-sm text-muted-foreground hover:text-primary transition-all hover:translate-x-1 inline-block group">
                  <span className="relative">
                    Trends
                    <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full" />
                  </span>
                </Link>
              </li>
              <li>
                <Link to="/suggestions" className="text-sm text-muted-foreground hover:text-primary transition-all hover:translate-x-1 inline-block group">
                  <span className="relative">
                    Suggestions
                    <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full" />
                  </span>
                </Link>
              </li>
              <li>
                <Link to="/upload" className="text-sm text-muted-foreground hover:text-primary transition-all hover:translate-x-1 inline-block group">
                  <span className="relative">
                    Upload Data
                    <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full" />
                  </span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Team Credits */}
          <div className="col-span-1 md:col-span-2">
            <h4 className="font-semibold mb-6 text-foreground">Our Team</h4>
            <div className="grid grid-cols-2 gap-6">
              {teamMembers.map((member) => (
                <div key={member.name} className="group">
                  <div className="flex items-center gap-3 p-3 rounded-lg bg-card/50 border border-border/30 hover:border-primary/30 transition-all hover:shadow-glow-green">
                    <div className="relative">
                      <div className="w-12 h-12 rounded-full bg-gradient-primary flex items-center justify-center text-sm font-bold shadow-lg group-hover:scale-110 transition-transform">
                        {member.name.split(" ").map(n => n[0]).join("")}
                      </div>
                      <div className="absolute inset-0 rounded-full bg-primary/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate text-foreground">{member.name}</p>
                      <p className="text-xs text-muted-foreground mb-1">{member.role}</p>
                      <a
                        href={member.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-1"
                      >
                        <Linkedin className="h-3 w-3" />
                        Connect
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-12 pt-8 border-t border-border/30 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-center md:text-left">
            <p className="text-sm text-muted-foreground mb-1">
              © 2025 CarbonTrackAI. All rights reserved.
            </p>
            <p className="text-xs text-muted-foreground/60">
              Built with sustainability in mind
            </p>
          </div>
          <div className="flex items-center gap-6">
            <a
              href="#"
              target="_blank"
              rel="noopener noreferrer"
              className="group relative"
            >
              <div className="absolute inset-0 bg-primary/20 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative p-2 rounded-full bg-card/50 border border-border/30 hover:border-primary/50 transition-colors">
                <Twitter className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
            </a>
            <a
              href="#"
              target="_blank"
              rel="noopener noreferrer"
              className="group relative"
            >
              <div className="absolute inset-0 bg-primary/20 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative p-2 rounded-full bg-card/50 border border-border/30 hover:border-primary/50 transition-colors">
                <Github className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
            </a>
            <a
              href="#"
              target="_blank"
              rel="noopener noreferrer"
              className="group relative"
            >
              <div className="absolute inset-0 bg-primary/20 rounded-full blur-md opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative p-2 rounded-full bg-card/50 border border-border/30 hover:border-primary/50 transition-colors">
                <Linkedin className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
