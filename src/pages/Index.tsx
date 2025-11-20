import { PortSimulator } from "@/components/PortSimulator";
import { Navigation } from "@/components/Navigation";
import { Theory } from "./Theory";
import { Methods } from "./Methods";
import { Practice } from "./Practice";

const Index = () => {
  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-primary mb-2">
            Програмування портів введення-виведення x86
          </h1>
          <p className="text-muted-foreground">
            Повний курс з теорії, методів та практики
          </p>
        </div>
        
        <Navigation>
          {{
            simulator: <PortSimulator />,
            theory: <Theory />,
            methods: <Methods />,
            practice: <Practice />
          }}
        </Navigation>
      </div>
    </div>
  );
};

export default Index;
