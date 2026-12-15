import EmergencyCasesSection from "../../components/EmergencyCases/EmergencyCases";
import usePageTitle from "../../hooks/usePageTitle";

export default function EmergencyCases() {
  usePageTitle("Emergency Cases");

  return <>
    <EmergencyCasesSection/>
  </>
}
