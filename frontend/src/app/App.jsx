// Screens switch through state, not URLs, so Back can never reopen a real screen.
import { useSession } from './session.jsx';
import SafetyBar from '../features/safety/SafetyBar.jsx';
import DecoyScreen from '../features/decoy/DecoyScreen.jsx';
import LanguageScreen from '../features/language/LanguageScreen.jsx';
import HomeScreen from '../features/home/HomeScreen.jsx';
import TriageScreen from '../features/triage/TriageScreen.jsx';
import DangerScreen from '../features/triage/DangerScreen.jsx';
import AiGuideScreen from '../features/ai-guide/AiGuideScreen.jsx';
import DirectoryScreen from '../features/directory/DirectoryScreen.jsx';
import SummaryScreen from '../features/summary/SummaryScreen.jsx';
import RightsScreen from '../features/rights/RightsScreen.jsx';
import TrustedContactScreen from '../features/trusted-contact/TrustedContactScreen.jsx';
import SafeArrivalScreen from '../features/safe-arrival/SafeArrivalScreen.jsx';
import UssdScreen from '../features/ussd/UssdScreen.jsx';
import ClosingScreen from '../features/closing/ClosingScreen.jsx';

const SCREENS = {
  decoy: DecoyScreen,
  language: LanguageScreen,
  home: HomeScreen,
  triage: TriageScreen,
  danger: DangerScreen,
  ai: AiGuideScreen,
  directory: DirectoryScreen,
  summary: SummaryScreen,
  rights: RightsScreen,
  contact: TrustedContactScreen,
  trip: SafeArrivalScreen,
  ussd: UssdScreen,
  closing: ClosingScreen,
};

export default function App() {
  const { session } = useSession();
  const Screen = SCREENS[session.screen] ?? SCREENS.decoy;
  return (
    <>
      {session.screen !== 'decoy' && <SafetyBar />}
      <Screen />
    </>
  );
}