import { useState } from "react";
import { authService } from "@/services/authService";
import { Href, useRouter } from "expo-router";

const useRegisterViewModel = () => {
  const router = useRouter();
  const [values, setValues] = useState({
    name: "",
    lastname: "",
    phone: "",
    email: "",
    postalcode: "",
    password: "",
    confirmPassword: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onChange = (property: string, value: any) => {
    setValues({ ...values, [property]: value });
  };

  const register = async () => {
    // Validaciones
    if (!values.name || !values.email || !values.password) {
      setError("Nombre, email y contraseña son obligatorios");
      return;
    }

    if (values.password !== values.confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }

    if (values.password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await authService.register({
        name: values.name,
        email: values.email,
        password: values.password,
        username: values.lastname || values.name,
        postalCode: values.postalcode,
      });
      // Redirigir al inicio después del registro exitoso
      router.replace("view/Login/login" as Href);
    } catch (err: any) {
      const message = err.response?.data?.error || "Error al registrarse. Intente de nuevo.";
      setError(message);
      console.error("Register error:", err);
    } finally {
      setLoading(false);
    }
  };

  return {
    ...values,
    onChange,
    register,
    loading,
    error,
  };
};

export default useRegisterViewModel;

