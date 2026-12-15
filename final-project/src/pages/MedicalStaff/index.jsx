import MedicalStaffSection from "../../components/MedicalStaff/MedicalStaff";
import usePageTitle from "../../hooks/usePageTitle";

export default function MedicalStaff() {
  usePageTitle("Medical Staff");

  return <>
    <MedicalStaffSection/>
  </>
}
