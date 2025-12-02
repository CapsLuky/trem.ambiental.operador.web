# 🌱 Tren Ambiental - Plataforma Web Operador

<div align="center">

![Angular](https://img.shields.io/badge/Angular-12.2-DD0031?style=for-the-badge&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-4.2-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![RxJS](https://img.shields.io/badge/RxJS-6.6-B7178C?style=for-the-badge&logo=reactivex&logoColor=white)
![PrimeNG](https://img.shields.io/badge/PrimeNG-12.2-007ACC?style=for-the-badge)

**Plataforma de gestão operacional para incentivo à reciclagem através de sistema de pontuação**

[Funcionalidades](#-funcionalidades) • [Arquitetura](#-arquitetura) • [Tecnologias](#-tecnologias) • [Instalação](#-instalação) • [Estrutura](#-estrutura-do-projeto)

</div>

---

## 📋 Sobre o Projeto

O **Tren Ambiental** é uma plataforma web que incentiva a reciclagem através de um sistema de pontuação gamificado. Este repositório contém o frontend operacional desenvolvido em Angular, responsável pela gestão completa do sistema de coleta, pesagem e distribuição de materiais recicláveis.

A aplicação permite que operadores, administradores e parceiros gerenciem todo o ciclo de vida dos materiais recicláveis, desde o cadastro de consumidores até a entrega de produtos em troca de pontos acumulados.

### 🎯 Objetivo

Facilitar a operação de centros de reciclagem através de uma interface intuitiva que:
- Registra doações de materiais recicláveis
- Calcula automaticamente pontuações baseadas em peso e tipo de material
- Gerencia catálogo de produtos disponíveis para troca
- Controla pedidos e entregas
- Fornece relatórios e rankings de participação

---

## ✨ Funcionalidades

### 🔐 Autenticação e Autorização
- Sistema de login com JWT (JSON Web Token)
- Controle de acesso baseado em perfis (Admin, Operador, Cliente, Parceiro)
- Interceptor HTTP para gerenciamento automático de tokens
- Guards de rota para proteção de páginas por permissão

### 📦 Gestão de Cadastros
- **Consumidores**: Cadastro e gerenciamento de usuários do sistema
- **Materiais Recicláveis**: Configuração de tipos de materiais aceitos e pontuação por quilo
- **Produtos**: Catálogo completo com controle de estoque e disponibilidade

### ⚖️ Pesagem e Coleta
- **Lançamento de Pesagens**: Registro de doações recebidas com cálculo automático de pontos
- **Histórico de Pesagens**: Consulta detalhada de todas as coletas realizadas
- **Ranking**: Visualização dos maiores contribuidores (disponível para parceiros)

### 🛒 Gestão de Pedidos
- **Lista de Pedidos**: Visualização e gerenciamento de solicitações de troca
- **Acompanhamento de Status**: Controle do fluxo de pedidos (pendente, em separação, entregue)
- **Histórico de Entregas**: Rastreabilidade completa das transações

### 📊 Relatórios e Análises
- Exportação de dados para Excel (XLSX)
- Dashboards com métricas de desempenho
- Análise de participação e engajamento

---

## 🏗️ Arquitetura

### Padrão de Organização

O projeto segue uma arquitetura modular baseada em **contextos de negócio**, promovendo:
- **Separação de responsabilidades** por domínio
- **Lazy Loading** para otimização de performance
- **Reutilização de componentes** através de módulos compartilhados
- **Escalabilidade** facilitada pela estrutura modular

```
src/app/
├── common/                    # Recursos compartilhados
│   ├── components/           # Componentes reutilizáveis (menu lateral, superior)
│   ├── services/             # Serviços globais (guards, error handling)
│   ├── models/               # Modelos de dados compartilhados
│   ├── interfaces/           # Contratos de dados
│   └── enum/                 # Enumerações (permissões, status)
│
└── contexto/                 # Módulos de negócio
    ├── autenticacao/         # Login, JWT, interceptors
    ├── cadastro/             # Gestão de consumidores, produtos e recicláveis
    ├── pesagem/              # Coleta, histórico e ranking
    ├── pedidos/              # Gestão de pedidos e entregas
    └── inicio/               # Dashboard principal
```

### Princípios Aplicados

#### 1. **Lazy Loading**
Todos os módulos de contexto são carregados sob demanda, reduzindo o bundle inicial:
```typescript
{
  path: 'pesagem',
  loadChildren: () => import('./contexto/pesagem/modules/coleta.module')
    .then(module => module.ColetaModule)
}
```

#### 2. **Route Guards**
Proteção de rotas baseada em permissões de usuário:
```typescript
{
  path: 'coleta',
  component: ColetaComponent,
  canActivate: [RotaGuardService],
  data: { permisoes: [EPermissaoAcesso.Operador] }
}
```

#### 3. **HTTP Interceptors**
Injeção automática de tokens JWT em todas as requisições:
```typescript
intercept(req: HttpRequest<any>, next: HttpHandler) {
  const token = this._tokenService.buscarToken();
  const cloned = req.clone({
    headers: req.headers.set('Authorization', 'Bearer ' + token)
  });
  return next.handle(cloned);
}
```

#### 4. **Reactive Programming**
Uso extensivo de RxJS para gerenciamento de estado e operações assíncronas

---

## 🛠️ Tecnologias

### Core
- **Angular 12.2** - Framework principal
- **TypeScript 4.2** - Linguagem de desenvolvimento
- **RxJS 6.6** - Programação reativa
- **Angular Router** - Gerenciamento de rotas

### UI/UX
- **PrimeNG 12.2** - Biblioteca de componentes UI
- **NG-ZORRO (Ant Design) 12.1** - Componentes complementares
- **SCSS/LESS** - Pré-processadores CSS
- **PrimeIcons** - Ícones

### Segurança
- **@auth0/angular-jwt 5.0** - Gerenciamento de JWT
- **crypto-js 4.1** - Criptografia client-side

### Utilitários
- **Moment.js 2.29** - Manipulação de datas
- **XLSX 0.17** - Exportação para Excel

### Testes
- **Jasmine 3.7** - Framework de testes
- **Karma 6.3** - Test runner

---

## 🚀 Instalação

### Pré-requisitos
- Node.js 12.x ou superior
- npm 6.x ou superior
- Angular CLI 12.x

## 📁 Estrutura do Projeto

```
tren-ambiental-web/
│
├── src/
│   ├── app/
│   │   ├── common/                      # Módulos compartilhados
│   │   │   ├── components/
│   │   │   │   ├── menu-lateral/       # Navegação lateral
│   │   │   │   └── menu-superior/      # Barra superior
│   │   │   ├── services/
│   │   │   │   ├── rota-guard.service.ts    # Proteção de rotas
│   │   │   │   └── handle-error.service.ts  # Tratamento de erros
│   │   │   ├── models/                 # DTOs e modelos
│   │   │   ├── interfaces/             # Contratos TypeScript
│   │   │   └── enum/                   # Enumerações
│   │   │
│   │   └── contexto/                   # Módulos de negócio
│   │       ├── autenticacao/
│   │       │   ├── pages/              # Tela de login
│   │       │   ├── services/           # Auth, Token, Interceptor
│   │       │   └── models/             # User, Credentials
│   │       │
│   │       ├── cadastro/
│   │       │   ├── pages/
│   │       │   │   ├── consumidor/     # CRUD de usuários
│   │       │   │   ├── produto/        # CRUD de produtos
│   │       │   │   └── reciclavel/     # CRUD de materiais
│   │       │   └── services/           # APIs de cadastro
│   │       │
│   │       ├── pesagem/
│   │       │   ├── pages/
│   │       │   │   ├── coleta/         # Registro de pesagens
│   │       │   │   ├── historico-pesagem/  # Consulta histórica
│   │       │   │   └── ranking/        # Top contribuidores
│   │       │   └── services/           # APIs de pesagem
│   │       │
│   │       ├── pedidos/
│   │       │   ├── pages/
│   │       │   │   ├── lista/          # Lista de pedidos
│   │       │   │   └── status/         # Acompanhamento
│   │       │   └── services/           # APIs de pedidos
│   │       │
│   │       └── inicio/
│   │           └── page/
│   │               └── inicio/         # Dashboard principal
│   │
│   ├── assets/                         # Recursos estáticos
│   │   └── img/                        # Imagens e logos
│   │
│   └── environments/                   # Configurações de ambiente
│       ├── environment.ts
│       ├── environment.dev.ts
│       └── environment.prod.ts
│
├── angular.json                        # Configuração do Angular
├── package.json                        # Dependências do projeto
├── tsconfig.json                       # Configuração TypeScript
└── karma.conf.js                       # Configuração de testes
```

---

## 🔌 Integração com Backend

A aplicação consome uma API RESTful que fornece:

### Endpoints Principais
- **Autenticação**: Login, refresh token, logout
- **Usuários**: CRUD de consumidores e operadores
- **Materiais**: Configuração de tipos e pontuações
- **Produtos**: Catálogo e controle de estoque
- **Pesagens**: Registro e histórico de coletas
- **Pedidos**: Criação, atualização e consulta
- **Relatórios**: Exportação de dados e métricas

### Comunicação
- Protocolo: **HTTP/HTTPS**
- Formato: **JSON**
- Autenticação: **Bearer Token (JWT)**
- Interceptor automático para injeção de headers

---

## 🎨 Padrões de Código

### Convenções
- **Nomenclatura**: camelCase para variáveis, PascalCase para classes
- **Componentes**: Sufixo `.component.ts`
- **Serviços**: Sufixo `.service.ts`
- **Modelos**: Sufixo `.model.ts`
- **Interfaces**: Prefixo `I` (ex: `IRequestResult`)
- **Enums**: Prefixo `E` (ex: `EPermissaoAcesso`)

### Organização de Módulos
Cada contexto segue a estrutura:
```
contexto/
├── pages/          # Componentes de página
├── components/     # Componentes internos
├── services/       # Serviços HTTP
├── models/         # Modelos de dados
├── routes/         # Configuração de rotas
└── modules/        # Declaração do módulo
```

---

## 🧪 Testes

```bash
# Executar testes unitários
npm test

# Executar testes com coverage
ng test --code-coverage
```

---

## 📦 Build

```bash
# Build de desenvolvimento
ng build --configuration development

# Build de produção
ng build --configuration production
```

Os artefatos serão gerados no diretório `dist/web-operador/`.

---

## 🔒 Segurança

### Implementações
- ✅ Autenticação JWT com refresh token
- ✅ Guards de rota baseados em permissões
- ✅ Criptografia de dados sensíveis (crypto-js)
- ✅ Sanitização de inputs
- ✅ Proteção contra XSS através do Angular
- ✅ HTTPS obrigatório em produção

### Perfis de Acesso
| Perfil | Permissões |
|--------|-----------|
| **Admin** | Acesso total, configuração de materiais e produtos |
| **Operador** | Registro de pesagens, gestão de pedidos, cadastro de consumidores |
| **Parceiro** | Visualização de rankings e relatórios |
| **Cliente** | Consulta de pontos e histórico (app mobile) |

---

## 🌐 Internacionalização

- Locale padrão: **pt-BR**
- Biblioteca: **ng-zorro-antd/i18n**
- Formatação de datas: **Moment.js**
- Suporte a múltiplos idiomas preparado

---

## 📈 Performance

### Otimizações Implementadas
- **Lazy Loading** de módulos
- **OnPush Change Detection** em componentes críticos
- **TrackBy** em listas dinâmicas
- **Bundle optimization** com tree-shaking
- **Compression** de assets em produção

### Métricas de Build
- Bundle inicial: < 500KB (gzipped)
- Tempo de carregamento: < 2s (3G)
- First Contentful Paint: < 1.5s

---

---

## 📞 Contato

Para mais informações sobre este projeto, entre em contato:

[![LinkedIn](https://img.shields.io/badge/LinkedIn-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/lucianorodriguess/)

---
