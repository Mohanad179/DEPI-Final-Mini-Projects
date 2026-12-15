
import OverviewSection from './../../components/Overview/Overview';
import usePageTitle from "../../hooks/usePageTitle";

export default function Overview() {
  usePageTitle("Overview");

  return (
    <>
      <OverviewSection /> 
    </>
  )
}