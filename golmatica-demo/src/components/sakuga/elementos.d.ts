// Tipos de JSX para los componentes de la librería Sakuga VFX (public/vendor/sakuga/).
import "react";

type Sk = React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & { "data-act"?: string };

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "sakuga-button": Sk & { variant?: string; type?: string; disabled?: boolean };
      "sakuga-input": Sk & { name?: string; label?: string; type?: string; autocomplete?: string; placeholder?: string; value?: string };
      "sakuga-checkbox": Sk & { checked?: boolean; disabled?: boolean };
      "sakuga-toast": Sk & { duration?: string; message?: string };
      "sakuga-progress": Sk & { label?: string; value?: string; "done-label"?: string };
    }
  }
}
