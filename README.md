# FleetControl

## Demonstração do sistema

![Dashboard operacional do FleetControl](docs/Images/dashboard.png)

[Acessar demonstração online](https://thiagobdias.github.io/fleetcontrol/)

**Sistema de gestão operacional de frotas para mineração**, desenvolvido a partir de fluxos de trabalho do ambiente de lavra, com foco em integridade dos dados, rastreabilidade de viagens e regras de negócio.

**[Acessar demonstração do painel](https://thiagobdias.github.io/fleetcontrol/)** · **[Repositório no GitHub](https://github.com/ThiagoBDias/fleetcontrol)**

> **Sobre a demonstração:** a versão pública no GitHub Pages utiliza dados fictícios e um mapa ilustrativo. Ela não consulta a API privada nem o banco de dados. O backend integrado ao PostgreSQL e o painel com autenticação JWT foram desenvolvidos e testados no ambiente local.

## Visão geral

O FleetControl modela o fluxo operacional de equipamentos e transportes em uma mina, conectando cadastros, alocações, locações, viagens e eventos. A aplicação diferencia a **representação operacional no banco** da **visualização dos dados no painel**, permitindo evoluir as regras de negócio sem depender do frontend.

### Funcionalidades implementadas

- **Cadastros e consultas via API:** empresas, minas, modelos e equipamentos, operadores, materiais, litologias e polígonos.
- **Gestão operacional:** locações, alocações de equipamentos e operadores, viagens e eventos de viagem.
- **Ciclo de viagens:** registro de eventos sequenciais e finalização de viagens com validações de regras operacionais.
- **Backend autenticado:** login administrativo com verificação de senha por hash PBKDF2 e emissão/validação de JWT; acesso protegido aos endpoints operacionais.
- **Painel React:** visão geral, equipamentos, locações e viagens, com filtros e consulta à API em ambiente local autenticado.
- **Demonstração pública:** painel responsivo com dados fictícios e mapa operacional ilustrativo, hospedado gratuitamente no GitHub Pages.

### Funcionalidades planejadas

Checklists, rotinas de manutenção, contingências, correções operacionais e acompanhamento geográfico com posições reais de equipamentos são possibilidades de evolução. **Não fazem parte da demonstração funcional atual.**

## Fluxo operacional

Uma viagem pode ser representada pela sequência de eventos:

```text
MOVIMENTANDO_VAZIO
        ↓
CARREGANDO
        ↓
MOVIMENTANDO_CHEIO
        ↓
BASCULANDO
        ↓
MOVIMENTANDO_VAZIO (próximo ciclo)
```

A API registra eventos de viagem e valida a progressão operacional. A finalização de uma viagem exige as condições previstas nas regras de negócio, incluindo o evento de basculamento.

## Tecnologias

| Camada | Tecnologias |
| --- | --- |
| Backend | C#, ASP.NET Core / .NET 10, API REST |
| Persistência | Entity Framework Core, PostgreSQL |
| Dados geoespaciais | PostGIS, NetTopologySuite |
| Frontend | React, TypeScript, Vite, CSS |
| Autenticação | JWT Bearer, PBKDF2-SHA256 para senha administrativa |
| Demonstração estática | GitHub Pages, GitHub Actions |

O projeto não exige Docker para o fluxo de desenvolvimento e publicação adotado atualmente.

## Arquitetura

```text
fleetcontrol/
├── backend/
│   └── FleetControl.Api/     # API .NET, serviços, entidades e acesso a dados
├── frontend/                # Aplicação React e versão demonstrativa
├── database/                # Recursos relacionados ao banco de dados
├── docs/                    # Documentação do projeto
└── .github/workflows/       # Publicação da demonstração no GitHub Pages
```

**Ambiente local autenticado:**

```text
React (Vite) → API ASP.NET Core (JWT) → Entity Framework Core → PostgreSQL/PostGIS
```

**Demonstração pública:**

```text
GitHub Pages → React (dados fictícios, sem API e sem credenciais)
```

## Como executar localmente

**Pré-requisitos:** SDK .NET 10, Node.js/npm e acesso a uma instância PostgreSQL com as extensões/configurações exigidas pelo backend.

1. Configure `ConnectionStrings:DefaultConnection` e os parâmetros de autenticação necessários no **.NET User Secrets** ou em variáveis de ambiente. Não inclua valores sensíveis em arquivos versionados.
2. Inicie a API na raiz do repositório:

   ```powershell
   dotnet run --project .\backend\FleetControl.Api\FleetControl.Api.csproj
   ```

3. Em outro terminal, inicie o frontend:

   ```powershell
   cd frontend
   npm ci
   npm run dev
   ```

4. Acesse o endereço informado pelo Vite, normalmente `http://localhost:5173/fleetcontrol/`. A API local costuma utilizar `http://localhost:5246` no perfil de desenvolvimento.

> A aplicação autenticada depende de credenciais administrativas configuradas localmente. O repositório não distribui usuário, senha ou chave JWT para uso público.

## Publicação e segurança

- A **demonstração** é publicada a partir do frontend compilado em modo `demo` e utiliza somente dados fictícios.
- O **backend com dados reais** permanece separado da versão pública; publicar uma API de produção requer configuração segura de HTTPS, segredos e controles operacionais adicionais.
- A chave JWT e os dados de conexão são configurados fora do código-fonte versionado.
- O mapa público é ilustrativo: seus pontos não representam rastreamento GPS em tempo real.

## Objetivo do projeto

Demonstrar desenvolvimento **backend com C#/.NET**, modelagem relacional e geoespacial, validações de domínio, integração de API com React e entrega de uma interface operacional para portfólio.
