import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import NotFound from "@/pages/not-found";
import { Layout } from "@/components/Layout";
import Dashboard from "@/pages/Dashboard";
import Items from "@/pages/Items";
import Categories from "@/pages/Categories";
import Charts from "@/pages/Charts";
import Timeline from "@/pages/Timeline";
import Reports from "@/pages/Reports";
import Settings from "@/pages/Settings";
import Poupanca from "@/pages/Poupanca";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/itens" component={Items} />
        <Route path="/categorias" component={Categories} />
        <Route path="/graficos" component={Charts} />
        <Route path="/timeline" component={Timeline} />
        <Route path="/relatorios" component={Reports} />
        <Route path="/poupanca" component={Poupanca} />
        <Route path="/configuracoes" component={Settings} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="mudanca-theme">
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
