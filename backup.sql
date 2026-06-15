--
-- PostgreSQL database dump
--

\restrict YKKuXvMYEx98hhcyzda1aguiPQv7Vay6FDYPMjdjPqTBdtolFdUOXx5qadLY5FA

-- Dumped from database version 18.2
-- Dumped by pg_dump version 18.2

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA public;


--
-- Name: EXTENSION pgcrypto; Type: COMMENT; Schema: -; Owner: 
--

COMMENT ON EXTENSION pgcrypto IS 'cryptographic functions';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: ai_cost_logs; Type: TABLE; Schema: public; Owner: u0_a398
--

CREATE TABLE public.ai_cost_logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    business_id uuid,
    provider text,
    key_id uuid,
    total_tokens integer,
    cost_usd numeric,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.ai_cost_logs OWNER TO u0_a398;

--
-- Name: ai_provider_keys; Type: TABLE; Schema: public; Owner: u0_a398
--

CREATE TABLE public.ai_provider_keys (
    id uuid NOT NULL,
    provider character varying(50) NOT NULL,
    api_key text NOT NULL,
    status character varying(20) DEFAULT 'active'::character varying,
    priority integer DEFAULT 1,
    daily_limit integer DEFAULT 100000,
    current_usage integer DEFAULT 0,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.ai_provider_keys OWNER TO u0_a398;

--
-- Name: ai_usage_logs; Type: TABLE; Schema: public; Owner: u0_a398
--

CREATE TABLE public.ai_usage_logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    business_id uuid,
    provider text,
    key_id uuid,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.ai_usage_logs OWNER TO u0_a398;

--
-- Name: billing_invoices; Type: TABLE; Schema: public; Owner: u0_a398
--

CREATE TABLE public.billing_invoices (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    business_id uuid,
    period text,
    usage_cost numeric,
    total_charge numeric,
    status text DEFAULT 'pending'::text,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.billing_invoices OWNER TO u0_a398;

--
-- Name: business_ai_config; Type: TABLE; Schema: public; Owner: u0_a398
--

CREATE TABLE public.business_ai_config (
    id uuid NOT NULL,
    business_id uuid,
    provider character varying(50) NOT NULL,
    model character varying(100) NOT NULL,
    temperature numeric(3,2) DEFAULT 0.7,
    max_tokens integer DEFAULT 4000,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.business_ai_config OWNER TO u0_a398;

--
-- Name: businesses; Type: TABLE; Schema: public; Owner: u0_a398
--

CREATE TABLE public.businesses (
    id uuid NOT NULL,
    name character varying(255) NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.businesses OWNER TO u0_a398;

--
-- Name: customers; Type: TABLE; Schema: public; Owner: u0_a398
--

CREATE TABLE public.customers (
    id uuid NOT NULL,
    business_id uuid,
    name character varying(255) NOT NULL,
    phone character varying(30),
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.customers OWNER TO u0_a398;

--
-- Name: users; Type: TABLE; Schema: public; Owner: u0_a398
--

CREATE TABLE public.users (
    id uuid NOT NULL,
    business_id uuid,
    name character varying(255) NOT NULL,
    role character varying(50) NOT NULL,
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


ALTER TABLE public.users OWNER TO u0_a398;

--
-- Data for Name: ai_cost_logs; Type: TABLE DATA; Schema: public; Owner: u0_a398
--

COPY public.ai_cost_logs (id, business_id, provider, key_id, total_tokens, cost_usd, created_at) FROM stdin;
\.


--
-- Data for Name: ai_provider_keys; Type: TABLE DATA; Schema: public; Owner: u0_a398
--

COPY public.ai_provider_keys (id, provider, api_key, status, priority, daily_limit, current_usage, created_at) FROM stdin;
a4104c9a-25e7-4858-8f78-12fc1bca66c1	gemini	AIzaSyBoizDEZNscjzJyu7nMBiEGgj0MA2fY0RU_KEY_1	active	1	100000	0	2026-06-05 03:11:38.387557
c1d6bf2f-7bca-44c8-8127-f5b50e58c219	gemini	AIzaSyBMLetRAzDLg8XuXyr6dVY8WnWt7HmXm3s_KEY_2	active	2	100000	0	2026-06-05 03:12:26.441348
1544fb5f-bfe8-4ad3-840b-97b13aec7ed6	gemini	ZVs4ToKqv1mY9I5Xrq706QEsnntNUwdfLxMUA_KEY_3	active	3	100000	0	2026-06-05 03:13:49.852829
071633d8-c773-4d8d-8926-1a73db959fe3	gemini	AIzaSyBjvy0I5uev_qWa_XjlcQ2_hDMOOQKyjVI_KEY_4	active	4	100000	0	2026-06-05 03:14:34.307128
0bda06a5-7736-4f31-8d9b-2d91c6a17a5b	gemini	AIzaSyBf1jeqU_FcXCFJj9Q6gZ4LfAyLDs3riIA_KEY_5	active	5	100000	0	2026-06-05 03:15:35.251623
9d266f22-920b-49e8-86a6-01c88f23b910	gemini	AIzaSyBpQUP3tJlj8pwM0tB4QziV4fBYUY5gj1Y_KEY_6	active	6	100000	0	2026-06-05 03:18:44.53223
\.


--
-- Data for Name: ai_usage_logs; Type: TABLE DATA; Schema: public; Owner: u0_a398
--

COPY public.ai_usage_logs (id, business_id, provider, key_id, created_at) FROM stdin;
\.


--
-- Data for Name: billing_invoices; Type: TABLE DATA; Schema: public; Owner: u0_a398
--

COPY public.billing_invoices (id, business_id, period, usage_cost, total_charge, status, created_at) FROM stdin;
\.


--
-- Data for Name: business_ai_config; Type: TABLE DATA; Schema: public; Owner: u0_a398
--

COPY public.business_ai_config (id, business_id, provider, model, temperature, max_tokens, created_at) FROM stdin;
f5c224dc-d7e1-49b2-a002-005b971f803f	7e32f48d-d1ae-472c-b5b8-1712f8b55fcc	gemini	gemini-3.1-flash-lite	0.70	4000	2026-06-05 03:05:36.418775
\.


--
-- Data for Name: businesses; Type: TABLE DATA; Schema: public; Owner: u0_a398
--

COPY public.businesses (id, name, created_at) FROM stdin;
7e32f48d-d1ae-472c-b5b8-1712f8b55fcc	Demo Business	2026-06-05 01:55:27.803212
\.


--
-- Data for Name: customers; Type: TABLE DATA; Schema: public; Owner: u0_a398
--

COPY public.customers (id, business_id, name, phone, created_at) FROM stdin;
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: u0_a398
--

COPY public.users (id, business_id, name, role, created_at) FROM stdin;
\.


--
-- Name: ai_cost_logs ai_cost_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: u0_a398
--

ALTER TABLE ONLY public.ai_cost_logs
    ADD CONSTRAINT ai_cost_logs_pkey PRIMARY KEY (id);


--
-- Name: ai_provider_keys ai_provider_keys_pkey; Type: CONSTRAINT; Schema: public; Owner: u0_a398
--

ALTER TABLE ONLY public.ai_provider_keys
    ADD CONSTRAINT ai_provider_keys_pkey PRIMARY KEY (id);


--
-- Name: ai_usage_logs ai_usage_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: u0_a398
--

ALTER TABLE ONLY public.ai_usage_logs
    ADD CONSTRAINT ai_usage_logs_pkey PRIMARY KEY (id);


--
-- Name: billing_invoices billing_invoices_pkey; Type: CONSTRAINT; Schema: public; Owner: u0_a398
--

ALTER TABLE ONLY public.billing_invoices
    ADD CONSTRAINT billing_invoices_pkey PRIMARY KEY (id);


--
-- Name: business_ai_config business_ai_config_pkey; Type: CONSTRAINT; Schema: public; Owner: u0_a398
--

ALTER TABLE ONLY public.business_ai_config
    ADD CONSTRAINT business_ai_config_pkey PRIMARY KEY (id);


--
-- Name: businesses businesses_pkey; Type: CONSTRAINT; Schema: public; Owner: u0_a398
--

ALTER TABLE ONLY public.businesses
    ADD CONSTRAINT businesses_pkey PRIMARY KEY (id);


--
-- Name: customers customers_pkey; Type: CONSTRAINT; Schema: public; Owner: u0_a398
--

ALTER TABLE ONLY public.customers
    ADD CONSTRAINT customers_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: u0_a398
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: business_ai_config business_ai_config_business_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: u0_a398
--

ALTER TABLE ONLY public.business_ai_config
    ADD CONSTRAINT business_ai_config_business_id_fkey FOREIGN KEY (business_id) REFERENCES public.businesses(id);


--
-- Name: customers customers_business_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: u0_a398
--

ALTER TABLE ONLY public.customers
    ADD CONSTRAINT customers_business_id_fkey FOREIGN KEY (business_id) REFERENCES public.businesses(id);


--
-- Name: users users_business_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: u0_a398
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_business_id_fkey FOREIGN KEY (business_id) REFERENCES public.businesses(id);


--
-- PostgreSQL database dump complete
--

\unrestrict YKKuXvMYEx98hhcyzda1aguiPQv7Vay6FDYPMjdjPqTBdtolFdUOXx5qadLY5FA

