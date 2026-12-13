(() => {
  "use strict";

  const root = "data/latest/";
  const status = document.querySelector("[data-latest-status]");
  const button = document.querySelector("[data-latest-refresh]");

  function setText(selector, value) {
    const element = document.querySelector(selector);
    if (element) element.textContent = value;
  }

  function formatNumber(value, digits = 2) {
    const number = Number(value);
    if (!Number.isFinite(number)) return "—";
    return new Intl.NumberFormat("pt-MZ", {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits
    }).format(number);
  }

  function formatTime(value) {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return new Intl.DateTimeFormat("pt-MZ", {
      dateStyle: "short",
      timeStyle: "short",
      timeZone: "UTC"
    }).format(date) + " UTC";
  }

  function revealImage(file, version) {
    const image = document.querySelector('[data-latest-image="' + file + '"]');
    if (!image) return;
    image.hidden = false;
    image.src = root + file + "?v=" + encodeURIComponent(version || "");
    image.onerror = () => {
      image.hidden = true;
      image.alt = "Visualização ainda indisponível; consulte a última execução do workflow.";
    };
  }

  async function refreshLatest() {
    if (button) {
      button.disabled = true;
      button.textContent = "A consultar…";
    }
    if (status) status.textContent = "A consultar o manifesto da última execução…";

    try {
      const response = await fetch(root + "manifest.json?v=" + Date.now(), {
        cache: "no-store"
      });
      if (!response.ok) {
        throw new Error("Ainda não existe uma execução automática publicada.");
      }
      const manifest = await response.json();
      const wave = manifest.waves || {};
      const current = manifest.currents || {};
      const integrated = manifest.integration || {};
      const w = wave.latest || {};
      const c = current.latest || {};
      const version = manifest.generated_at_utc || Date.now();

      setText("[data-latest-generated]", formatTime(manifest.generated_at_utc));
      setText("[data-latest-reference]", formatTime(manifest.reference_time_utc));
      setText("[data-latest-hs]", formatNumber(w.VHM0_m) + " m");
      setText("[data-latest-period]", formatNumber(w.VTM02_s) + " s");
      setText("[data-latest-current]", formatNumber(c.speed_total_m_s, 3) + " m/s");
      setText("[data-latest-common-count]", String(integrated.coincident_records ?? "—"));
      setText("[data-latest-wave-time]", "Válido: " + formatTime(wave.last_time_utc));
      setText("[data-latest-current-time]", "Válido: " + formatTime(current.last_time_utc));

      [
        "waves_map_latest.svg",
        "currents_map_latest.svg",
        "waves_timeseries_latest.svg",
        "currents_components_latest.svg",
        "integrated_timeseries_latest.svg"
      ].forEach(file => revealImage(file, version));

      document.querySelectorAll("[data-latest-download]").forEach(link => {
        const file = link.getAttribute("data-latest-download");
        link.href = root + file;
        link.hidden = false;
      });
      const manifestLink = document.querySelector("[data-latest-manifest]");
      if (manifestLink) {
        manifestLink.href = root + "manifest.json";
        manifestLink.hidden = false;
      }

      if (status) {
        status.textContent =
          "Produtos derivados carregados. Ondas: " +
          formatTime(wave.time_start_utc) + " a " + formatTime(wave.time_end_utc) +
          ". Correntes: " + formatTime(current.time_start_utc) + " a " +
          formatTime(current.time_end_utc) + ". Os valores são modelados.";
      }
    } catch (error) {
      if (status) {
        status.textContent =
          "A primeira execução automática ainda não publicou dados. Configure as credenciais Copernicus Marine em GitHub Secrets, seleccione GitHub Actions como fonte do Pages e execute o workflow manualmente em Actions.";
      }
    } finally {
      if (button) {
        button.disabled = false;
        button.textContent = "Actualizar painel";
      }
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (button) button.addEventListener("click", refreshLatest);
    refreshLatest();
  });
})();