import BedManagementSection from "../../components/BedManagement/BedManagement";
import usePageTitle from "../../hooks/usePageTitle";

export default function BedManagement() {
  usePageTitle("Beds");

  return <>
    <BedManagementSection/>
  </>
}
