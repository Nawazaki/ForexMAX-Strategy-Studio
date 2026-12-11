import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import { Admin, Dashboard, Detail, Strategies, Wizard } from "./pages/Studio";

function Router() {
  return <Switch>
    <Route path="/" component={Home}/>
    <Route path="/strategy-studio" component={Dashboard}/>
    <Route path="/strategy-studio/new">{()=> <Wizard/>}</Route>
    <Route path="/strategies" component={Strategies}/>
    <Route path="/strategies/:id/edit">{params=><Wizard id={params.id}/>}</Route>
    <Route path="/strategies/:id">{params=><Detail id={params.id}/>}</Route>
    <Route path="/admin" component={Admin}/>
    <Route path="/404" component={NotFound}/>
    <Route component={NotFound}/>
  </Switch>;
}
export default function App() {
  return <ErrorBoundary><ThemeProvider defaultTheme="light"><TooltipProvider><Toaster/><Router/></TooltipProvider></ThemeProvider></ErrorBoundary>;
}
