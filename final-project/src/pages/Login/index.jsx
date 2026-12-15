import LoginForm from "../../components/Login/LoginForm";
import usePageTitle from "../../hooks/usePageTitle";

export default function Login() {
  usePageTitle("Login");

  return (
    <LoginForm />
  )
}
