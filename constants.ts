import { ToolboxData, PaymentFrequency } from './types';

export const TOOLBOX_DATA: ToolboxData = {
  "toolbox_id": "checkpoint_toolbox_v1",
  "name": "Caja de Herramientas de Obra",
  "description": "Herramientas simples para medir, calcular y evitar errores en obra.",
  "version": "1.0.0",
  "tools": [
    {
      "tool_id": "escuadra_90",
      "name": "Escuadra (90°)",
      "category": "Medición",
      "description": "Verifica si una esquina está a 90 grados usando la diagonal.",
      "inputs": [
        {
          "id": "lado_a",
          "label": "Lado A",
          "unit": "metros",
          "description": "Medida del primer lado"
        },
        {
          "id": "lado_b",
          "label": "Lado B",
          "unit": "metros",
          "description": "Medida del segundo lado"
        }
      ],
      "calculation": {
        "formula": "C = sqrt(A^2 + B^2)",
        "result_id": "diagonal_c",
        "result_label": "Diagonal (C)",
        "unit": "metros"
      },
      "usage_instructions": [
        "Medí el lado A.",
        "Medí el lado B.",
        "Cargá los valores.",
        "Medí la diagonal real y compará."
      ],
      "example": {
        "lado_a": 3,
        "lado_b": 4,
        "resultado": 5
      },
      "infography": {
        "enabled": true,
        "asset_url": ""
      },
      "ai_capataz": {
        "enabled": true,
        "script": "Medí los dos lados. Si la diagonal da lo mismo que acá, la esquina está bien."
      }
    },
    {
      "tool_id": "metros_cuadrados",
      "name": "Metros Cuadrados (m²)",
      "category": "Superficie",
      "description": "Calcula superficie para pisos, losas o paredes.",
      "inputs": [
        {
          "id": "largo",
          "label": "Largo",
          "unit": "metros"
        },
        {
          "id": "ancho",
          "label": "Ancho",
          "unit": "metros"
        }
      ],
      "calculation": {
        "formula": "m2 = largo * ancho",
        "result_id": "metros_cuadrados",
        "result_label": "Superficie",
        "unit": "m2"
      },
      "usage_instructions": [
        "Medí el largo.",
        "Medí el ancho.",
        "Multiplicá y listo."
      ],
      "example": {
        "largo": 5,
        "ancho": 4,
        "resultado": 20
      },
      "infography": {
        "enabled": true,
        "asset_url": ""
      },
      "ai_capataz": {
        "enabled": true,
        "script": "Largo por ancho. No falla. Acordate de agregar un 10% de desperdicio si comprás cerámica."
      }
    },
    {
      "tool_id": "metros_cubicos",
      "name": "Metros Cúbicos (m³)",
      "category": "Volumen",
      "description": "Calcula volumen para hormigón, rellenos o excavaciones.",
      "inputs": [
        {
          "id": "largo",
          "label": "Largo",
          "unit": "metros"
        },
        {
          "id": "ancho",
          "label": "Ancho",
          "unit": "metros"
        },
        {
          "id": "alto",
          "label": "Alto / Espesor",
          "unit": "metros"
        }
      ],
      "calculation": {
        "formula": "m3 = largo * ancho * alto",
        "result_id": "metros_cubicos",
        "result_label": "Volumen",
        "unit": "m3"
      },
      "usage_instructions": [
        "Medí largo.",
        "Medí ancho.",
        "Medí el espesor.",
        "Multiplicá todo."
      ],
      "example": {
        "largo": 5,
        "ancho": 3,
        "alto": 0.2,
        "resultado": 3
      },
      "infography": {
        "enabled": true,
        "asset_url": ""
      },
      "ai_capataz": {
        "enabled": true,
        "script": "Todo lo que tiene espesor se mide en metros cúbicos. Ojo con el nivel."
      }
    },
    {
      "tool_id": "dosificacion_hormigon",
      "name": "Dosificación de Hormigón",
      "category": "Materiales",
      "description": "Calcula cuánto material comprar según el tipo de hormigón y el volumen necesario.",
      "inputs": [
        {
          "id": "volumen_objetivo",
          "label": "Hormigón a preparar",
          "unit": "m3",
          "description": "Cantidad final de hormigón compacto que necesitás"
        },
        {
          "id": "modo_preparacion",
          "label": "Tipo de hormigón",
          "type": "select",
          "options": [
            "estructural",
            "comun",
            "pobre"
          ]
        }
      ],
      "coefficients": {
        "cemento": 0.32,
        "arena": 0.64,
        "piedra": 0.67,
        "cascote": 0.75,
        "agua": 1.0
      },
      "modes": {
        "estructural": {
          "label": "Hormigón Estructural",
          "proportion": "1 : 2 : 3",
          "materials": {
            "cemento": 1,
            "arena": 2,
            "piedra": 3
          },
          "result_reference": {
            "cemento_kg": 310,
            "arena_m3": 0.47,
            "piedra_m3": 0.71
          },
          "capataz_hint": "Este es el fuerte. No se jode acá."
        },
        "comun": {
          "label": "Hormigón Común",
          "proportion": "1 : 3 : 3",
          "materials": {
            "cemento": 1,
            "arena": 3,
            "piedra": 3
          },
          "result_reference": {
            "cemento_kg": 270,
            "arena_m3": 0.60,
            "piedra_m3": 0.60
          },
          "capataz_hint": "Este va bien para losas y bases."
        },
        "pobre": {
          "label": "Hormigón Pobre",
          "proportion": "1 : 4 : 8",
          "materials": {
            "cemento": 1,
            "arena": 4,
            "cascote": 8
          },
          "result_reference": {
            "cemento_kg": 150,
            "arena_m3": 0.45,
            "cascote_m3": 0.91
          },
          "capataz_hint": "Rellena, no aguanta carga."
        }
      },
      "calculation_logic": {
        "method": "coeficiente_aportamiento",
        "description": "El volumen final se obtiene aplicando coeficientes de compactación a cada material.",
        "formula": "Volumen real = Σ(volumen material × coeficiente)"
      },
      "outputs": [
        {
          "material": "cemento",
          "unit": "kg"
        },
        {
          "material": "arena",
          "unit": "m3"
        },
        {
          "material": "piedra",
          "unit": "m3"
        },
        {
          "material": "cascote",
          "unit": "m3",
          "optional": true
        }
      ],
      "usage_instructions": [
        "Elegí el tipo de hormigón.",
        "Poné cuántos metros cúbicos necesitás.",
        "Comprá lo que te dice la calculadora."
      ],
      "infography": {
        "enabled": true,
        "asset_url": ""
      },
      "ai_capataz": {
        "enabled": true,
        "role": "guia_dosificacion",
        "script_templates": {
          "estructural": "Este hormigón es fuerte. No escatimes material.",
          "comun": "Este es el de todos los días.",
          "pobre": "No lo cargues después, eh."
        }
      }
    },
    {
      "tool_id": "pendiente",
      "name": "Pendiente / Caída",
      "category": "Nivelación",
      "description": "Calcula pendiente para desagües o duchas.",
      "inputs": [
        {
          "id": "desnivel",
          "label": "Desnivel (lo que baja)",
          "unit": "cm"
        },
        {
          "id": "largo",
          "label": "Largo total",
          "unit": "cm"
        }
      ],
      "calculation": {
        "formula": "pendiente = (desnivel / largo) * 100",
        "result_id": "pendiente_porcentaje",
        "result_label": "Pendiente",
        "unit": "%"
      },
      "usage_instructions": [
        "Medí cuánto baja en cm.",
        "Medí el largo en cm.",
        "Calculá el porcentaje."
      ],
      "example": {
        "desnivel": 10,
        "largo": 100,
        "resultado": "10%"
      },
      "infography": {
        "enabled": true,
        "asset_url": ""
      },
      "ai_capataz": {
        "enabled": true,
        "script": "La pendiente no se calcula a ojo. Para cloacal usá entre 1% y 3%."
      }
    }
  ]
};

export const JOB_TITLES = [
  { label: "Peón", value: "Peón", desc: "Ayudante general" },
  { label: "Medio Oficial", value: "Medio Oficial", desc: "Técnico en desarrollo" },
  { label: "Oficial", value: "Oficial", desc: "Especialista calificado" },
  { label: "Encargado", value: "Encargado", desc: "Supervisor de obra" },
];

export const PAYMENT_FREQUENCIES: PaymentFrequency[] = ['Diario', 'Semanal', 'Quincenal', 'Mensual'];

export const DAYS_OF_WEEK = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];