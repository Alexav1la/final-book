import { Redirect } from "expo-router";
import href from "expo-router/build/link/href";

export default function Index() {
  return <Redirect href="/view/Login/login" />;
}