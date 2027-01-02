import { useLanguage } from "@/utils/languageSwitcher";
import { Globe, Mail, Smartphone, Bot } from "lucide-react";
import type { ProfileEntity } from "@/types/ProfileData";

const profileLinks = [{
        label: "GitHub",
        href: "https://github.com/T0RR35",
        icon: Bot
    },
    {
        label: "LinkedIn",
        href: "https://linkedin.com/in/rafaeltorresmodesto/",
        icon: Globe
    },
    {
        label: "WhatsApp",
        href: "https://wa.me/5531989790048",
        icon: Smartphone
    },
    {
        label: "E-mail",
        href: "mailto:modestorresrafael@gmail.com",
        icon: Mail
    }
]

const english_profile : ProfileEntity = {
    subtitle: "Backend Software Engineer",
    location: "Belo Horizonte, MG, Brazil",
    stats: [
        { value: "4+", label: "Years coding" },
        { value: "1+", label: "Year professional experience" },
        { value: "5", label: "Projects shipped" },
        { value: "4", label: "Systems in prod" },
    ],
    about: {
        title: "About",
        text: "I'm Rafael Torres, a 19-year-old Software Engineering student at PUC Minas based in Belo Horizonte, Brazil. I've been programming since I was 15, exploring new technologies and building software solutions. I currently contribute to Rede Blockchain Brasil (RBB) at Prodemge as a Blockchain Software Development Intern, working with Solidity, Hyperledger Besu, and Docker. Previously, I worked as a Full-Stack Developer Intern at the Belo Horizonte City Council (CMBH), building web applications with Django and Docker.",
    },
    techs: {
        title: "Technical DNA",
        labels: {
            languages: "Languages",
            frameworks: "Frameworks",
            databases: "Databases",
            tools: "Tools & DevOps",
            concepts: "Concepts",
        },
        languages: ["TypeScript", "JavaScript", "Python", "Java", "Solidity", "C++", "C"],
        frameworks: ["React", "Node.js", "Django", "Spring Boot"],
        databases: ["PostgreSQL", "MySQL", "MongoDB"],
        tools: ["Docker", "Git", "GitLab", "MetaMask"],
        concepts: ["Blockchain", "API", "ORM"],
    },
    education: {
        title: "Education",
        items: [
            {
                title: "Software Engineering",
                organization: "Pontifical Catholic University of Minas Gerais (PUC Minas)",
                period: "2026 — 2029 (expected)",
                description: "Software development, engineering practices, and system design.",
            },
            {
                title: "Information Technology Technical Degree",
                organization: "Federal Center for Technological Education of Minas Gerais (CEFET-MG)",
                period: "2023 — 2025",
                description: "Programming, databases, web development, and software engineering.",
            },
        ],
    },
    certifications: {
        title: "Certifications",
        items: [
            { title: "Implementing Databases", issuer: "Bradesco", year: 2024 },
            { title: "Data Modeling", issuer: "Bradesco", year: 2024 },
        ],
    },
    languages: {
        title: "Languages",
        items: [
            { name: "Portuguese", level: "Native" },
            { name: "English", level: "Professional (C1)" },
        ],
    },
};

const portuguese_profile : ProfileEntity = {
    subtitle: "Engenheiro de Software Backend",
    location: "Belo Horizonte, MG, Brasil",
    stats: [
        { value: "4+", label: "Anos programando" },
        { value: "1+", label: "Ano de experiência profissional" },
        { value: "5", label: "Projetos entregues" },
        { value: "4", label: "Sistemas em produção" },
    ],
    about: {
        title: "Sobre",
        text: "Sou Rafael Torres, estudante de Engenharia de Software na PUC Minas, tenho 19 anos e moro em Belo Horizonte. Programo desde os 15 anos, sempre explorando novas tecnologias e construindo soluções de software. Atualmente contribuo com a Rede Blockchain Brasil (RBB) na Prodemge como estagiário em Desenvolvimento de Software Blockchain, trabalhando com Solidity, Hyperledger Besu e Docker. Antes disso, atuei como estagiário Desenvolvedor Full-Stack na Câmara Municipal de Belo Horizonte (CMBH), desenvolvendo aplicações web com Django e Docker.",
    },
    techs: {
        title: "DNA Técnico",
        labels: {
            languages: "Linguagens",
            frameworks: "Frameworks",
            databases: "Bancos de dados",
            tools: "Ferramentas & DevOps",
            concepts: "Conceitos",
        },
        languages: ["TypeScript", "JavaScript", "Python", "Java", "Solidity", "C++", "C"],
        frameworks: ["React", "Node.js", "Django", "Spring Boot"],
        databases: ["PostgreSQL", "MySQL", "MongoDB"],
        tools: ["Docker", "Git", "GitLab", "MetaMask"],
        concepts: ["Blockchain", "API", "ORM"],
    },
    education: {
        title: "Formação",
        items: [
            {
                title: "Engenharia de Software",
                organization: "Pontifícia Universidade Católica de Minas Gerais (PUC Minas)",
                period: "2026 — 2029 (previsto)",
                description: "Desenvolvimento de software, práticas de engenharia e design de sistemas.",
            },
            {
                title: "Técnico em Informática",
                organization: "Centro Federal de Educação Tecnológica de Minas Gerais (CEFET-MG)",
                period: "2023 — 2025",
                description: "Programação, bancos de dados, desenvolvimento web e engenharia de software.",
            },
        ],
    },
    certifications: {
        title: "Certificações",
        items: [
            { title: "Implementando Banco de Dados", issuer: "Bradesco", year: 2024 },
            { title: "Modelagem de Dados", issuer: "Bradesco", year: 2024 },
        ],
    },
    languages: {
        title: "Idiomas",
        items: [
            { name: "Português", level: "Nativo" },
            { name: "Inglês", level: "Profissional (C1)" },
        ],
    },
};

const profiles: Record<"en" | "pt", ProfileEntity> = {
    en: english_profile,
    pt: portuguese_profile,
};

export function useProfile(): ProfileEntity {
    const language = useLanguage();
    return profiles[language as "en" | "pt"] ?? english_profile;
}

export function useProfileLinks(){
    return profileLinks;
}