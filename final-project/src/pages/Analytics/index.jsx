import AnalyticsSection from "../../components/Analytics/Analytics";
import usePageTitle from "../../hooks/usePageTitle";

export default function Analytics() {
  usePageTitle("Analytics");

  return <>
    <AnalyticsSection/>
  </>
}
