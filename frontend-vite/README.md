# Interactive Map UCN - Vite + TypeScript + React# React + TypeScript + Vite

Mapa interactivo del Campus Guayacán de la Universidad Católica del Norte (UCN) Coquimbo.This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

## 🚀 TecnologíasCurrently, two official plugins are available:

- **React 19** - Framework de UI- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh

- **TypeScript 5.9** - Type safety- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

- **Vite 7** - Build tool y dev server ultrarrápido

- **Axios** - Cliente HTTP con interceptors## React Compiler

- **Leaflet 1.9** - Biblioteca de mapas interactivos

- **Turf.js 6.5** - Análisis geoespacial avanzadoThe React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

- **ESLint** - Linting con reglas TypeScript

## Expanding the ESLint configuration

## 📦 Instalación

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

````bash

# Instalar dependencias```js

npm installexport default defineConfig([

  globalIgnores(['dist']),

# Copiar archivo de variables de entorno  {

cp .env.example .env    files: ['**/*.{ts,tsx}'],

```    extends: [

      // Other configs...

## 🛠️ Desarrollo

      // Remove tseslint.configs.recommended and replace with this

```bash      tseslint.configs.recommendedTypeChecked,

# Iniciar servidor de desarrollo (puerto 3000)      // Alternatively, use this for stricter rules

npm run dev      tseslint.configs.strictTypeChecked,

      // Optionally, add this for stylistic rules

# Build para producción      tseslint.configs.stylisticTypeChecked,

npm run build

      // Other configs...

# Preview del build    ],

npm run preview    languageOptions: {

      parserOptions: {

# Verificar tipos TypeScript        project: ['./tsconfig.node.json', './tsconfig.app.json'],

npm run type-check        tsconfigRootDir: import.meta.dirname,

      },

# Linting      // other options...

npm run lint    },

```  },

])

## 📁 Estructura del Proyecto```



```You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

src/

├── components/          # Componentes React (.tsx)```js

│   ├── Map/            # Componentes del mapa// eslint.config.js

│   ├── Forms/          # Formulariosimport reactX from 'eslint-plugin-react-x'

│   ├── UI/             # Componentes de interfazimport reactDom from 'eslint-plugin-react-dom'

│   └── RouteNetwork/   # Red de rutas

├── hooks/              # Custom hooks (.ts)export default defineConfig([

├── services/           # Servicios de API con Axios (.ts)  globalIgnores(['dist']),

│   ├── api.ts         # Cliente Axios configurado  {

│   ├── buildingService.ts    files: ['**/*.{ts,tsx}'],

│   ├── roomService.ts    extends: [

│   └── routeService.ts      // Other configs...

├── utils/              # Utilidades (.ts)      // Enable lint rules for React

│   ├── spatialUtils.ts # Funciones geoespaciales con Turf.js      reactX.configs['recommended-typescript'],

│   └── mapUtils.ts      // Enable lint rules for React DOM

├── constants/          # Constantes y configuración (.ts)      reactDom.configs.recommended,

│   ├── mapConfig.ts   # Configuración del mapa    ],

│   └── formConstants.ts    languageOptions: {

├── types/              # Definiciones de tipos TypeScript      parserOptions: {

│   └── index.ts       # Building, Room, Route, etc.        project: ['./tsconfig.node.json', './tsconfig.app.json'],

└── styles/             # Estilos globales (.css)        tsconfigRootDir: import.meta.dirname,

```      },

      // other options...

## 🌐 Variables de Entorno    },

  },

Ver `.env.example` para configuración disponible:])

- `VITE_API_BASE_URL`: URL base del API backend```


## 📝 Convenciones de Código

### Archivos y Carpetas
- **Componentes**: PascalCase con extensión `.tsx` (ej: `MapComponent.tsx`)
- **Hooks**: camelCase con prefijo `use` y extensión `.ts` (ej: `useBuildings.ts`)
- **Servicios**: camelCase con sufijo `Service` y extensión `.ts` (ej: `buildingService.ts`)
- **Utilidades**: camelCase con extensión `.ts` (ej: `spatialUtils.ts`)
- **Tipos**: interfaces en PascalCase en `types/index.ts`
- **Constantes**: UPPER_SNAKE_CASE o camelCase para objetos

### TypeScript
- Uso estricto de tipos (`strict: true`)
- Interfaces para estructuras de datos
- Type safety en servicios y componentes
- Path aliases configurados (`@components`, `@services`, etc.)

### Axios
- Cliente HTTP centralizado con interceptors
- Logging automático de requests/responses
- Manejo de errores consistente
- Tipos genéricos para responses

## 🔗 Backend

Este frontend se conecta a un backend Node.js/Express. Asegúrate de que el backend esté corriendo en `http://localhost:3001`.

## ✨ Características

- ✅ TypeScript con type safety completo
- ✅ Axios con interceptors configurados
- ✅ Path aliases para imports limpios
- ✅ Análisis geoespacial con Turf.js
- ✅ Mapas interactivos con Leaflet
- ✅ ESLint configurado para TypeScript
- ✅ Hot Module Replacement (HMR)
- ✅ Build optimizado con Vite

## 📊 Estado de Migración

- [x] Configuración base (Vite + TypeScript)
- [x] Tipos TypeScript definidos
- [x] Constantes migradas
- [x] Servicios con Axios
- [x] Utilidades (Turf.js)
- [ ] Hooks personalizados
- [ ] Componentes UI
- [ ] Componentes Forms
- [ ] Componentes Map
- [ ] App.tsx y main.tsx
````
