import { useState } from "react";
import { useForm } from "react-hook-form";
import { useAuth } from "../hooks/useAuth";
import useClientes from "../hooks/useCliente";
import "./Profile.css";

const PREFIJOS = ["+54", "+598", "+55", "+56", "+595", "+591", "+51", "+57", "+52", "+34", "+1"];

const parseTelefono = (tel = "") => {
  const limpio = tel.trim();
  if (!limpio) return { prefijo: "+54", numero: "" };
  const match = PREFIJOS.find((p) => limpio.startsWith(p));
  return match
    ? { prefijo: match, numero: limpio.slice(match.length).trim() }
    : { prefijo: "+54", numero: limpio };
};

const Profile = () => {
  const { user, logout } = useAuth();
  const { updateClient } = useClientes();
  const [editMode, setEditMode] = useState(false);
  const [activeSection, setActiveSection] = useState("personal");

  const telInicial = parseTelefono(user?.telefono || "");

  const defaultValues = {
    name: user?.name || "",
    apellido: user?.apellido || "",
    usuario: user?.usuario || "",
    prefijo: telInicial.prefijo,
    telefono: telInicial.numero,
    contraseña: "",
    confirmPassword: "",
  };

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues });

  const onSubmit = async (data) => {
    const telefonoNuevo = data.telefono?.trim() ? `${data.prefijo} ${data.telefono.trim()}` : "";
    const telefonoOriginal = user?.telefono?.trim() || "";

    const cambios = {};
    if (data.name !== defaultValues.name) cambios.name = data.name;
    if (data.apellido !== defaultValues.apellido) cambios.apellido = data.apellido;
    if (data.usuario !== defaultValues.usuario) cambios.usuario = data.usuario;
    if (telefonoNuevo !== telefonoOriginal) cambios.telefono = telefonoNuevo || null;
    if (data.contraseña?.trim()) cambios.contraseña = data.contraseña;

    if (Object.keys(cambios).length === 0) {
      alert("No se detectaron cambios para guardar.");
      setEditMode(false);
      return;
    }

    try {
      await updateClient({ id: user?.id, ...cambios });
      reset({ ...data, contraseña: "", confirmPassword: "" });
      setEditMode(false);
      alert("Los cambios se guardaron con éxito.\nSu sesión se cerrará y deberá volver a iniciar sesión.");
      logout();
    } catch (error) {
      console.error("Error al actualizar perfil:", error);
    }
  };

  const handleCancel = () => {
    reset(defaultValues);
    setEditMode(false);
  };

  return (
    <div className="profile-page">
      <div className="profile-header">
        <h1>Perfil</h1>
        <p>Administrar la información personal de su cuenta</p>
      </div>

      <div className="profile-content">
        <aside className="profile-card">
          <div className="profile-avatar">👤</div>
          <div className="profile-info">
            <h2>{defaultValues.name} {defaultValues.apellido}</h2>
            <p className="profile-role">Rol: {user?.rol || "Usuario"}</p>

            <div className="profile-details">
              <div className="detail-item">
                <label>Email:</label>
                <span>{defaultValues.usuario}</span>
              </div>
              <div className="detail-item">
                <label>Teléfono:</label>
                <span>{user?.telefono || "Sin registrar"}</span>
              </div>
            </div>
          </div>

          <div className="profile-actions">
            {!editMode ? (
              <button type="button" className="edit-btn" onClick={() => setEditMode(true)}>
                Editar Perfil
              </button>
            ) : (
              <div className="edit-actions">
                <button type="button" className="cancel-btn" onClick={handleCancel}>
                  Cancelar
                </button>
                <button
                  type="button"
                  className="save-btn"
                  onClick={handleSubmit(onSubmit)}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Guardando..." : "Guardar Cambios"}
                </button>
              </div>
            )}
          </div>
        </aside>

        <div className="profile-sections">
          <div className="section-card">
            <div className="section-tabs">
              <button
                type="button"
                className={`tab ${activeSection === "personal" ? "active" : ""}`}
                onClick={() => setActiveSection("personal")}
              >
                Información Personal
              </button>
              <button
                type="button"
                className={`tab ${activeSection === "security" ? "active" : ""}`}
                onClick={() => setActiveSection("security")}
              >
                Seguridad
              </button>
            </div>

            <div className="section-content">
              {activeSection === "personal" ? (
                <div className="form-section">
                  <h4>Información Básica</h4>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="name">Nombre</label>
                      <input
                        id="name"
                        type="text"
                        className="form-input"
                        disabled={!editMode}
                        {...register("name", editMode ? { required: "El nombre es requerido" } : {})}
                      />
                      {errors.name && <div className="error-message">{errors.name.message}</div>}
                    </div>

                    <div className="form-group">
                      <label htmlFor="apellido">Apellido</label>
                      <input
                        id="apellido"
                        type="text"
                        className="form-input"
                        disabled={!editMode}
                        {...register("apellido", editMode ? { required: "El apellido es requerido" } : {})}
                      />
                      {errors.apellido && <div className="error-message">{errors.apellido.message}</div>}
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="usuario">Email</label>
                    <input
                      id="usuario"
                      type="email"
                      className="form-input"
                      disabled={!editMode}
                      {...register("usuario", editMode ? {
                        required: "El email es requerido",
                        pattern: {
                          value: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/,
                          message: "Email no válido",
                        },
                      } : {})}
                    />
                    {errors.usuario && <div className="error-message">{errors.usuario.message}</div>}
                  </div>

                  <div className="form-group">
                    <label htmlFor="telefono">Teléfono (opcional)</label>
                    <div className={`phone-input-wrapper ${!editMode ? "disabled" : ""}`}>
                      <select
                        id="prefijo"
                        aria-label="Código de área"
                        className="phone-prefix-select"
                        disabled={!editMode}
                        {...register("prefijo")}
                      >
                        {PREFIJOS.map((p) => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                      <input
                        id="telefono"
                        type="tel"
                        inputMode="numeric"
                        className="phone-number-input"
                        disabled={!editMode}
                        placeholder="Ingresá tu número"
                        {...register("telefono", editMode ? {
                          validate: (value) => {
                            const limpio = value?.trim();
                            if (!limpio) return true;
                            const soloDigitos = limpio.replace(/[\s-]/g, "");
                            if (!/^\d+$/.test(soloDigitos)) return "Ingrese solo números";
                            if (soloDigitos.length < 6 || soloDigitos.length > 15) {
                              return "Ingrese un número de teléfono válido (6 a 15 dígitos)";
                            }
                            return true;
                          },
                        } : {})}
                      />
                    </div>
                    {errors.telefono && <div className="error-message">{errors.telefono.message}</div>}
                  </div>
                </div>
              ) : (
                <div className="form-section">
                  <h4>Seguridad</h4>
                  <div className="password-note">
                    <p><strong>Importante:</strong> Dejar en blanco si no desea cambiar la contraseña.</p>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="contraseña">Nueva Contraseña</label>
                      <input
                        id="contraseña"
                        type="password"
                        className="form-input"
                        disabled={!editMode}
                        placeholder="Dejar en blanco para no cambiar"
                        {...register("contraseña", editMode ? {
                          minLength: {
                            value: 6,
                            message: "La contraseña debe tener al menos 6 caracteres",
                          },
                        } : {})}
                      />
                      {errors.contraseña && <div className="error-message">{errors.contraseña.message}</div>}
                    </div>

                    <div className="form-group">
                      <label htmlFor="confirmPassword">Confirmar Contraseña</label>
                      <input
                        id="confirmPassword"
                        type="password"
                        className="form-input"
                        disabled={!editMode}
                        placeholder="Confirmar nueva contraseña"
                        {...register("confirmPassword", editMode ? {
                          validate: (value) => {
                            const password = watch("contraseña");
                            if (password && value !== password) return "Las contraseñas no coinciden";
                            return true;
                          },
                        } : {})}
                      />
                      {errors.confirmPassword && (
                        <div className="error-message">{errors.confirmPassword.message}</div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
