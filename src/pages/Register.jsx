import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import "./Register.css";

const EyeIcon = ({ visible }) =>
  visible ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );

const Register = () => {
  const { registerUser, errorLogin } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onSubmit",
    defaultValues: {
      prefijo: "+54",
    },
  });

  const passwordValue = watch("contraseña");

  const onSubmit = async (data) => {
    const telefonoLimpio = data.telefono?.trim();
    const datosFormulario = {
      name: data.name,
      apellido: data.apellido,
      usuario: data.usuario,
      contraseña: data.contraseña,
      telefono: telefonoLimpio ? `${data.prefijo} ${telefonoLimpio}` : "",
    };

    const result = await registerUser(datosFormulario);
    if (!result?.success) return;
    navigate("/login");
  };

  return (
    <div className="register-page">
      <div className="register-container">
        <div className="register-header">
          <h1>Crear Cuenta</h1>
          <p>Complete sus datos para registrarse</p>
        </div>

        <form className="register-form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="form-group">
            <label htmlFor="name">Nombre</label>
            <input
              id="name"
              className="form-input"
              {...register("name", { required: "El nombre es requerido" })}
              placeholder="Nombre"
            />
            {errors.name && <div className="error-message">{errors.name.message}</div>}
          </div>

          <div className="form-group">
            <label htmlFor="apellido">Apellido</label>
            <input
              id="apellido"
              className="form-input"
              {...register("apellido", { required: "El apellido es requerido" })}
              placeholder="Apellido"
            />
            {errors.apellido && <div className="error-message">{errors.apellido.message}</div>}
          </div>

          <div className="form-group">
            <label htmlFor="usuario">Email</label>
            <input
              id="usuario"
              type="email"
              className="form-input"
              {...register("usuario", {
                required: "El usuario (email) es requerido",
                pattern: {
                  value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/,
                  message: "Formato de email no válido",
                },
              })}
              placeholder="Email"
              autoComplete="username"
            />
            {errors.usuario && <div className="error-message">{errors.usuario.message}</div>}
          </div>

          <div className="form-group">
            <label htmlFor="telefono">Teléfono (opcional)</label>
            <div className="phone-input-wrapper">
              <select
                id="prefijo"
                aria-label="Código de área"
                className="phone-prefix-select"
                {...register("prefijo")}
              >
                <option value="+54">+54</option>
                <option value="+598">+598</option>
                <option value="+55">+55</option>
                <option value="+56">+56</option>
                <option value="+595">+595</option>
                <option value="+591">+591</option>
                <option value="+51">+51</option>
                <option value="+57">+57</option>
                <option value="+52">+52</option>
                <option value="+34">+34</option>
                <option value="+1">+1</option>
              </select>
              <input
                id="telefono"
                type="tel"
                inputMode="numeric"
                className="phone-number-input"
                {...register("telefono", {
                  validate: (value) => {
                    const limpio = value?.trim();
                    if (!limpio) return true;
                    const soloDigitos = limpio.replace(/[\s-]/g, "");
                    if (!/^\d+$/.test(soloDigitos)) {
                      return "Ingrese solo números";
                    }
                    if (soloDigitos.length < 6 || soloDigitos.length > 15) {
                      return "Ingrese un número de teléfono válido (6 a 15 dígitos)";
                    }
                    return true;
                  },
                })}
                placeholder="Ingresá tu número"
                autoComplete="tel-national"
              />
            </div>
            {errors.telefono && <div className="error-message">{errors.telefono.message}</div>}
          </div>

          <div className="form-group">
            <label htmlFor="contraseña">Contraseña</label>
            <div className="password-input-wrapper">
              <input
                id="contraseña"
                type={showPassword ? "text" : "password"}
                className="form-input"
                {...register("contraseña", { required: "La contraseña es requerida" })}
                placeholder="Contraseña"
                autoComplete="new-password"
              />
              <button
                type="button"
                className="toggle-password-btn"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Mostrar u ocultar contraseña"
              >
                <EyeIcon visible={showPassword} />
              </button>
            </div>
            {errors.contraseña && <div className="error-message">{errors.contraseña.message}</div>}
          </div>

          <div className="form-group">
            <label htmlFor="confirmarContraseña">Confirmar contraseña</label>
            <div className="password-input-wrapper">
              <input
                id="confirmarContraseña"
                type={showConfirmPassword ? "text" : "password"}
                className="form-input"
                {...register("confirmarContraseña", {
                  required: "Debe confirmar la contraseña",
                  validate: (value) =>
                    value === passwordValue || "Las contraseñas no coinciden",
                })}
                placeholder="Confirmar contraseña"
                autoComplete="new-password"
              />
              <button
                type="button"
                className="toggle-password-btn"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label="Mostrar u ocultar confirmación de contraseña"
              >
                <EyeIcon visible={showConfirmPassword} />
              </button>
            </div>
            {errors.confirmarContraseña && (
              <div className="error-message">{errors.confirmarContraseña.message}</div>
            )}
          </div>

          <button className="register-btn" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Registrando..." : "Registrarse"}
          </button>

          {errorLogin && <div className="error-message">{errorLogin}</div>}
        </form>

        <div className="register-footer">
          <p>
            ¿Ya tenés una cuenta?{" "}
            <Link to="/login" className="login-link">
              Iniciar sesión
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;