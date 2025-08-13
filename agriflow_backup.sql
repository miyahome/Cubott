--
-- PostgreSQL database dump
--

-- Dumped from database version 16.9
-- Dumped by pg_dump version 16.9

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: job_card_status; Type: TYPE; Schema: public; Owner: neondb_owner
--

CREATE TYPE public.job_card_status AS ENUM (
    'created',
    'in_progress',
    'completed',
    'cancelled'
);


ALTER TYPE public.job_card_status OWNER TO neondb_owner;

--
-- Name: priority; Type: TYPE; Schema: public; Owner: neondb_owner
--

CREATE TYPE public.priority AS ENUM (
    'normal',
    'high',
    'urgent'
);


ALTER TYPE public.priority OWNER TO neondb_owner;

--
-- Name: request_status; Type: TYPE; Schema: public; Owner: neondb_owner
--

CREATE TYPE public.request_status AS ENUM (
    'pending',
    'approved',
    'assigned',
    'in_progress',
    'awaiting_parts',
    'completed',
    'cancelled',
    'pending_manufacturer_approval'
);


ALTER TYPE public.request_status OWNER TO neondb_owner;

--
-- Name: request_type; Type: TYPE; Schema: public; Owner: neondb_owner
--

CREATE TYPE public.request_type AS ENUM (
    'oil_change',
    'breakdown',
    'warranty_claim',
    'other'
);


ALTER TYPE public.request_type OWNER TO neondb_owner;

--
-- Name: user_role; Type: TYPE; Schema: public; Owner: neondb_owner
--

CREATE TYPE public.user_role AS ENUM (
    'admin',
    'operator',
    'technician',
    'manufacturer',
    'manufacturer_warehouse',
    'supervisor'
);


ALTER TYPE public.user_role OWNER TO neondb_owner;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: customers; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.customers (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    tenant_id character varying NOT NULL,
    name text NOT NULL,
    phone text NOT NULL,
    alternate_phone text,
    email text,
    address text,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    village text
);


ALTER TABLE public.customers OWNER TO neondb_owner;

--
-- Name: employee_evaluations; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.employee_evaluations (
    id text NOT NULL,
    tenant_id text NOT NULL,
    employee_id text NOT NULL,
    evaluated_by text NOT NULL,
    evaluation_date date NOT NULL,
    period text NOT NULL,
    date_of_joining date,
    total_experience text,
    can_load_unload_machine text,
    can_harvest_machine text,
    cutter_bar_section text,
    feeder_bar_section text,
    threshing_section text,
    sieve_box_and_augers text,
    grain_tank_and_augers text,
    chassis_section text,
    lubricants_oils text,
    engine_section text,
    others text,
    overall_rating text,
    comments text,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.employee_evaluations OWNER TO neondb_owner;

--
-- Name: inventory; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.inventory (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    tenant_id character varying NOT NULL,
    part_number text NOT NULL,
    part_name text NOT NULL,
    category text NOT NULL,
    current_stock integer DEFAULT 0,
    min_stock integer DEFAULT 0,
    supplier text,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.inventory OWNER TO neondb_owner;

--
-- Name: job_cards; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.job_cards (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    tenant_id character varying NOT NULL,
    service_request_id character varying NOT NULL,
    issues_reported text NOT NULL,
    estimated_hours integer,
    status character varying DEFAULT 'created'::character varying,
    created_by character varying NOT NULL,
    assigned_technician_id character varying,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    track_number text,
    meter_seal_available boolean,
    fuel_tank_level text,
    side_doors_hand_over boolean,
    tool_box_hand_over boolean,
    video_taken boolean,
    cutter_bar_section text,
    feeder_box_section text,
    threshing_section text,
    sieve_box_and_augers text,
    grain_tank_and_augers text,
    chassis_section text,
    engine_section text,
    body_parts text,
    other_complaints text,
    meter_reading integer,
    service_type text,
    parts_usage text DEFAULT '[]'::text
);


ALTER TABLE public.job_cards OWNER TO neondb_owner;

--
-- Name: media; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.media (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    tenant_id character varying NOT NULL,
    service_request_id character varying,
    file_name text NOT NULL,
    file_path text NOT NULL,
    file_type text NOT NULL,
    file_size integer,
    uploaded_by character varying,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.media OWNER TO neondb_owner;

--
-- Name: service_requests; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.service_requests (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    tenant_id character varying NOT NULL,
    ticket_number text NOT NULL,
    customer_id character varying,
    vehicle_id character varying,
    type public.request_type NOT NULL,
    status public.request_status DEFAULT 'pending'::public.request_status,
    priority public.priority DEFAULT 'normal'::public.priority,
    description text NOT NULL,
    current_location text NOT NULL,
    assigned_technician_id character varying,
    completed_at timestamp without time zone,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    customer_name text DEFAULT ''::text NOT NULL,
    chassis_number text DEFAULT ''::text NOT NULL,
    alternate_phone text,
    warranty_status text,
    customer_phone text,
    kms_driven integer,
    meter_reading integer,
    service_type text,
    maintenance_type text
);


ALTER TABLE public.service_requests OWNER TO neondb_owner;

--
-- Name: technician_logs; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.technician_logs (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    tenant_id character varying NOT NULL,
    service_request_id character varying NOT NULL,
    technician_id character varying NOT NULL,
    time_spent integer,
    work_description text,
    parts_used text,
    created_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.technician_logs OWNER TO neondb_owner;

--
-- Name: tenants; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.tenants (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    domain text,
    logo text,
    contact_email text,
    contact_phone text,
    address text,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.tenants OWNER TO neondb_owner;

--
-- Name: users; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.users (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    tenant_id character varying NOT NULL,
    username text NOT NULL,
    email text NOT NULL,
    password text NOT NULL,
    role public.user_role NOT NULL,
    full_name text NOT NULL,
    phone text,
    is_active boolean DEFAULT true,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now()
);


ALTER TABLE public.users OWNER TO neondb_owner;

--
-- Name: vehicles; Type: TABLE; Schema: public; Owner: neondb_owner
--

CREATE TABLE public.vehicles (
    id character varying DEFAULT gen_random_uuid() NOT NULL,
    tenant_id character varying NOT NULL,
    customer_id character varying NOT NULL,
    chassis_number text NOT NULL,
    model text,
    year_of_purchase integer,
    created_at timestamp without time zone DEFAULT now(),
    updated_at timestamp without time zone DEFAULT now(),
    warranty_end_date timestamp without time zone,
    purchase_date date,
    warranty_months integer DEFAULT 12,
    engine_number text,
    hp text,
    battery_number text,
    last_service_date timestamp without time zone
);


ALTER TABLE public.vehicles OWNER TO neondb_owner;

--
-- Data for Name: customers; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.customers (id, tenant_id, name, phone, alternate_phone, email, address, created_at, updated_at, village) FROM stdin;
93c7e9ff-40c2-45c6-bf1d-d36bc12c86d6	005fa2e0-902e-4542-839f-04b73122e840	ADAPA RAMESH	+91-9876543210	\N	adapa.ramesh@email.com	Customer Address	2025-07-30 15:08:42.359484	2025-07-30 15:08:42.359487	\N
4869b7a5-de1c-4307-9849-b170624e1579	005fa2e0-902e-4542-839f-04b73122e840	AINALA MUNESWARAO	+91-9876543210	\N	ainala.muneswarao@email.com	Customer Address	2025-07-30 15:08:42.416836	2025-07-30 15:08:42.416843	\N
c84e17f7-ba21-45ad-a213-d0305665f559	005fa2e0-902e-4542-839f-04b73122e840	ANAMREDDY VENKAT	+91-9876543210	\N	anamreddy.venkat@email.com	Customer Address	2025-07-30 15:08:42.473731	2025-07-30 15:08:42.473734	\N
c705d2aa-bbbc-4f46-b5b2-3f58ee8580fb	005fa2e0-902e-4542-839f-04b73122e840	ANAMREDY VENKAT	+91-9876543210	\N	anamredy.venkat@email.com	Customer Address	2025-07-30 15:08:42.530869	2025-07-30 15:08:42.530874	\N
b1ecc356-d00f-44b0-81d7-f4d488cc5a25	005fa2e0-902e-4542-839f-04b73122e840	ANDRU SRI HARI	+91-9876543210	\N	andru.sri.hari@email.com	Customer Address	2025-07-30 15:08:42.587779	2025-07-30 15:08:42.587783	\N
373a8716-2647-4fdd-94fe-1b56d5c55853	005fa2e0-902e-4542-839f-04b73122e840	ANNAM REDDY VENKAT	+91-9876543210	\N	annam.reddy.venkat@email.com	Customer Address	2025-07-30 15:08:42.645637	2025-07-30 15:08:42.64564	\N
c277bb4b-44f4-4725-b65a-cc6823265432	005fa2e0-902e-4542-839f-04b73122e840	AYINALA MUNESWARRAO	+91-9876543210	\N	ayinala.muneswarrao@email.com	Customer Address	2025-07-30 15:08:42.702745	2025-07-30 15:08:42.702749	\N
23e0ba01-b7bf-4ab6-bac4-fdb5e2cf08b3	005fa2e0-902e-4542-839f-04b73122e840	AYINALA.MUNESWARRAO	+91-9876543210	\N	ayinala.muneswarrao@email.com	Customer Address	2025-07-30 15:08:42.759858	2025-07-30 15:08:42.759863	\N
a1d4a7d7-321e-415b-b85b-4b3065d0cc7e	005fa2e0-902e-4542-839f-04b73122e840	AYINAM PADMA	+91-9876543210	\N	ayinam.padma@email.com	Customer Address	2025-07-30 15:08:42.817174	2025-07-30 15:08:42.817178	\N
5fbb6866-4f96-4c1a-8664-67bb43c5d58f	005fa2e0-902e-4542-839f-04b73122e840	BANDARU RAMA SRINU	+91-9876543210	\N	bandaru.rama.srinu@email.com	Customer Address	2025-07-30 15:08:42.873857	2025-07-30 15:08:42.873862	\N
50be6e5e-066b-47a4-b6d6-31b6f7765e56	005fa2e0-902e-4542-839f-04b73122e840	BANDELA ESHWARRAO	+91-9876543210	\N	bandela.eshwarrao@email.com	Customer Address	2025-07-30 15:08:42.93121	2025-07-30 15:08:42.931215	\N
c6c86517-e109-44ba-ab86-ee3a174bb740	005fa2e0-902e-4542-839f-04b73122e840	BODAPATI SRINIVAS RAO	+91-9876543210	\N	bodapati.srinivas.rao@email.com	Customer Address	2025-07-30 15:08:42.988244	2025-07-30 15:08:42.988249	\N
7f6f2419-5862-4330-81fd-d07409e93b17	005fa2e0-902e-4542-839f-04b73122e840	Bodapudi Sravani 	+91-9876543210	\N	bodapudi.sravani.@email.com	Customer Address	2025-07-30 15:08:43.04528	2025-07-30 15:08:43.045285	\N
57d2a339-9ebf-4152-a220-f54b595b67da	005fa2e0-902e-4542-839f-04b73122e840	BOKKA ADIYYA	+91-9876543210	\N	bokka.adiyya@email.com	Customer Address	2025-07-30 15:08:43.102104	2025-07-30 15:08:43.102108	\N
2eb1b0f3-586d-4690-8181-a261f153222f	005fa2e0-902e-4542-839f-04b73122e840	BOTTA SATYANARAYANA	+91-9876543210	\N	botta.satyanarayana@email.com	Customer Address	2025-07-30 15:08:43.158786	2025-07-30 15:08:43.15879	\N
da975ce7-b663-46d3-8c93-0bcaaec6a103	005fa2e0-902e-4542-839f-04b73122e840	BOTTA SURESH	+91-9876543210	\N	botta.suresh@email.com	Customer Address	2025-07-30 15:08:43.215494	2025-07-30 15:08:43.215497	\N
d7d6a07f-ad5d-4a85-8a6a-7f509fa33126	005fa2e0-902e-4542-839f-04b73122e840	BUDALA VENKATA RAMESH	+91-9876543210	\N	budala.venkata.ramesh@email.com	Customer Address	2025-07-30 15:08:43.272447	2025-07-30 15:08:43.272451	\N
5214722e-ffe4-4e0f-9b4d-1d2b1f3c89b8	005fa2e0-902e-4542-839f-04b73122e840	C H MOHANRAO	+91-9876543210	\N	c.h.mohanrao@email.com	Customer Address	2025-07-30 15:08:43.329313	2025-07-30 15:08:43.329317	\N
80d5acc3-9012-4220-8443-97ab8bd6f917	005fa2e0-902e-4542-839f-04b73122e840	CH MOHAN RAO	+91-9876543210	\N	ch.mohan.rao@email.com	Customer Address	2025-07-30 15:08:43.386334	2025-07-30 15:08:43.386337	\N
22f8c253-6f8d-4b85-be74-55d9aeadba15	005fa2e0-902e-4542-839f-04b73122e840	CHEBROLU RAJESH	+91-9876543210	\N	chebrolu.rajesh@email.com	Customer Address	2025-07-30 15:08:43.443191	2025-07-30 15:08:43.443195	\N
f24e51b6-c2b6-41d5-add4-81f09bd908e7	005fa2e0-902e-4542-839f-04b73122e840	CHINTA MOHAN RAO	+91-9876543210	\N	chinta.mohan.rao@email.com	Customer Address	2025-07-30 15:08:43.500788	2025-07-30 15:08:43.500792	\N
11345c6d-b38a-433d-a6c9-d21eb6a4d698	005fa2e0-902e-4542-839f-04b73122e840	DANAKONDA DEVI	+91-9876543210	\N	danakonda.devi@email.com	Customer Address	2025-07-30 15:08:43.557648	2025-07-30 15:08:43.557652	\N
6b94afb5-a149-410d-ba34-28b82aed54a7	005fa2e0-902e-4542-839f-04b73122e840	DASAM VENKAT KUMAR	+91-9876543210	\N	dasam.venkat.kumar@email.com	Customer Address	2025-07-30 15:08:43.614464	2025-07-30 15:08:43.614468	\N
ef7c889f-804d-470e-b7bc-a530cffabb75	005fa2e0-902e-4542-839f-04b73122e840	DASARI VENKATA RAMESH	+91-9876543210	\N	dasari.venkata.ramesh@email.com	Customer Address	2025-07-30 15:08:43.671347	2025-07-30 15:08:43.67135	\N
764505f4-5571-4986-b67b-ced869f00ddf	005fa2e0-902e-4542-839f-04b73122e840	DEEPA	+91-9876543210	\N	deepa@email.com	Customer Address	2025-07-30 15:08:43.728369	2025-07-30 15:08:43.728373	\N
8760f88d-a495-4b8f-9143-664a89aa1a62	005fa2e0-902e-4542-839f-04b73122e840	DILEEP KUMAR	+91-9876543210	\N	dileep.kumar@email.com	Customer Address	2025-07-30 15:08:43.785688	2025-07-30 15:08:43.785692	\N
ef3d277d-33d4-42fe-a443-f731de9da034	005fa2e0-902e-4542-839f-04b73122e840	DOLLA RATHNAM RAJU	+91-9876543210	\N	dolla.rathnam.raju@email.com	Customer Address	2025-07-30 15:08:43.842941	2025-07-30 15:08:43.842946	\N
7234d90a-0cd6-4d7f-8ecb-317735a8f27b	005fa2e0-902e-4542-839f-04b73122e840	EERI SURENDHRA	+91-9876543210	\N	eeri.surendhra@email.com	Customer Address	2025-07-30 15:08:43.900239	2025-07-30 15:08:43.900243	\N
1324f693-98a6-4a92-acb0-0e65f1f8c7d4	005fa2e0-902e-4542-839f-04b73122e840	EERI SURRENDRA	+91-9876543210	\N	eeri.surrendra@email.com	Customer Address	2025-07-30 15:08:43.95732	2025-07-30 15:08:43.957326	\N
9e34c9c4-fcec-4cc8-b5a3-a67091d25a67	005fa2e0-902e-4542-839f-04b73122e840	EGALA RAGHU KUMAR	+91-9876543210	\N	egala.raghu.kumar@email.com	Customer Address	2025-07-30 15:08:44.014218	2025-07-30 15:08:44.014222	\N
320203ac-97e8-4775-9d70-1f34d1d5f7a5	005fa2e0-902e-4542-839f-04b73122e840	GANGULA VIGNESWAR RAO	+91-9876543210	\N	gangula.vigneswar.rao@email.com	Customer Address	2025-07-30 15:08:44.071201	2025-07-30 15:08:44.071205	\N
6ea8a2de-bb95-4548-a507-34ff87f76f07	005fa2e0-902e-4542-839f-04b73122e840	GANGULA VIGNESWARRAO	+91-9876543210	\N	gangula.vigneswarrao@email.com	Customer Address	2025-07-30 15:08:44.128089	2025-07-30 15:08:44.128094	\N
5b296ca1-76f4-4600-9bbb-a534525dede3	005fa2e0-902e-4542-839f-04b73122e840	GANJA BHAVANI	+91-9876543210	\N	ganja.bhavani@email.com	Customer Address	2025-07-30 15:08:44.185118	2025-07-30 15:08:44.185121	\N
9aaf9ecc-0ea8-4078-ae1b-1499b1db1c35	005fa2e0-902e-4542-839f-04b73122e840	GK CHAKRAVARTHY	+91-9876543210	\N	gk.chakravarthy@email.com	Customer Address	2025-07-30 15:08:44.242029	2025-07-30 15:08:44.242034	\N
59d41c1b-a869-430b-9d70-986a969be08e	005fa2e0-902e-4542-839f-04b73122e840	GOGGI VINOD	+91-9876543210	\N	goggi.vinod@email.com	Customer Address	2025-07-30 15:08:44.299791	2025-07-30 15:08:44.299809	\N
863dcb80-2159-4ba0-9a50-7ac96ad1ba07	005fa2e0-902e-4542-839f-04b73122e840	GOGGI VINODH KUMAR	+91-9876543210	\N	goggi.vinodh.kumar@email.com	Customer Address	2025-07-30 15:08:44.356756	2025-07-30 15:08:44.35676	\N
26f5a537-7c40-4fcc-9e63-c3c7b7cf9094	005fa2e0-902e-4542-839f-04b73122e840	GOPI KRISHNA	+91-9876543210	\N	gopi.krishna@email.com	Customer Address	2025-07-30 15:08:44.41368	2025-07-30 15:08:44.413683	\N
9ca6b013-2621-43aa-96bc-2c1cedd27783	005fa2e0-902e-4542-839f-04b73122e840	HANUMANTH RAO VADLAMUDI	+91-9876543210	\N	hanumanth.rao.vadlamudi@email.com	Customer Address	2025-07-30 15:08:44.470499	2025-07-30 15:08:44.470503	\N
9df23153-2940-4e91-ad63-177afc61fd2b	005fa2e0-902e-4542-839f-04b73122e840	J.MUTHYALA RAJU	+91-9876543210	\N	j.muthyala.raju@email.com	Customer Address	2025-07-30 15:08:44.527482	2025-07-30 15:08:44.527486	\N
13de0de6-7758-4c5e-9f78-4a469e25787b	005fa2e0-902e-4542-839f-04b73122e840	J.SAMBA SIVARAO	+91-9876543210	\N	j.samba.sivarao@email.com	Customer Address	2025-07-30 15:08:44.593561	2025-07-30 15:08:44.593565	\N
7c762c86-bfd0-4799-85fa-b13cfa2e4164	005fa2e0-902e-4542-839f-04b73122e840	JONNA SATYANARAYANA	+91-9876543210	\N	jonna.satyanarayana@email.com	Customer Address	2025-07-30 15:08:44.650852	2025-07-30 15:08:44.650856	\N
3514306f-b50f-4b0d-8f5a-5e0eb16b6caa	005fa2e0-902e-4542-839f-04b73122e840	JONNA SRINU	+91-9876543210	\N	jonna.srinu@email.com	Customer Address	2025-07-30 15:08:44.708028	2025-07-30 15:08:44.708032	\N
ce4faa1b-bde1-4aa1-97c8-19f2a857cf5f	005fa2e0-902e-4542-839f-04b73122e840	JUTTIGA MUTYALA RAJU	+91-9876543210	\N	juttiga.mutyala.raju@email.com	Customer Address	2025-07-30 15:08:44.765149	2025-07-30 15:08:44.765152	\N
c8ae03f1-de1d-44ef-85ae-3e0b68158668	005fa2e0-902e-4542-839f-04b73122e840	K.V.V.SATYANARAYANA	+91-9876543210	\N	k.v.v.satyanarayana@email.com	Customer Address	2025-07-30 15:08:44.821937	2025-07-30 15:08:44.821941	\N
5fb15b36-eef7-4393-80ea-a52e3d35dad8	005fa2e0-902e-4542-839f-04b73122e840	K.V.VSATYANARAYANA	+91-9876543210	\N	k.v.vsatyanarayana@email.com	Customer Address	2025-07-30 15:08:44.87898	2025-07-30 15:08:44.878984	\N
6abd6200-6132-4694-8667-eed6f95a0bb7	005fa2e0-902e-4542-839f-04b73122e840	KAKULA MUSALAIH	+91-9876543210	\N	kakula.musalaih@email.com	Customer Address	2025-07-30 15:08:44.935798	2025-07-30 15:08:44.935802	\N
a0d9821a-7e01-4576-8b6e-44d7dc50f78b	005fa2e0-902e-4542-839f-04b73122e840	KANDREGULA NARASIMHA SWAMY	+91-9876543210	\N	kandregula.narasimha.swamy@email.com	Customer Address	2025-07-30 15:08:44.992672	2025-07-30 15:08:44.992676	\N
3e9d276f-eeb9-443b-b451-f7cfdf3f906b	005fa2e0-902e-4542-839f-04b73122e840	KANDREGULA RAJU	+91-9876543210	\N	kandregula.raju@email.com	Customer Address	2025-07-30 15:08:45.049961	2025-07-30 15:08:45.049965	\N
157c1041-9b65-4884-a029-2ea2f1e25d06	005fa2e0-902e-4542-839f-04b73122e840	KANDREGULA RANGA RAO	+91-9876543210	\N	kandregula.ranga.rao@email.com	Customer Address	2025-07-30 15:08:45.108232	2025-07-30 15:08:45.108236	\N
7d66b215-53f7-4563-bf85-d9bc74c8d739	005fa2e0-902e-4542-839f-04b73122e840	KANTETHI KANTHARAO	+91-9876543210	\N	kantethi.kantharao@email.com	Customer Address	2025-07-30 15:08:45.165236	2025-07-30 15:08:45.165241	\N
b736d599-38ab-4579-882a-a848da1780d4	005fa2e0-902e-4542-839f-04b73122e840	KANTHETI NAGA MOUNIKA	+91-9876543210	\N	kantheti.naga.mounika@email.com	Customer Address	2025-07-30 15:08:45.22218	2025-07-30 15:08:45.222183	\N
30f4065c-b0e7-4395-b799-a2388b0a758c	005fa2e0-902e-4542-839f-04b73122e840	KANTIPUDI RAJESH	+91-9876543210	\N	kantipudi.rajesh@email.com	Customer Address	2025-07-30 15:08:45.284222	2025-07-30 15:08:45.284226	\N
e17ab7b0-964d-4ca4-ab90-d335ab93aefd	005fa2e0-902e-4542-839f-04b73122e840	KARINKI RAMAKRISHNA	+91-9876543210	\N	karinki.ramakrishna@email.com	Customer Address	2025-07-30 15:08:45.341517	2025-07-30 15:08:45.341521	\N
68d8cb26-0d57-4b73-b271-b5570bc5b2ed	005fa2e0-902e-4542-839f-04b73122e840	KARUTURI RAMESH	+91-9876543210	\N	karuturi.ramesh@email.com	Customer Address	2025-07-30 15:08:45.398759	2025-07-30 15:08:45.398764	\N
ad826e2a-bfd0-48de-a7c2-b51ad7a121a4	005fa2e0-902e-4542-839f-04b73122e840	KASANGI KRISHNAMURTHY	+91-9876543210	\N	kasangi.krishnamurthy@email.com	Customer Address	2025-07-30 15:08:45.455711	2025-07-30 15:08:45.455715	\N
24df1732-6f67-4135-95aa-3cafbe576350	005fa2e0-902e-4542-839f-04b73122e840	KATTA NAGENDRA SWAMY	+91-9876543210	\N	katta.nagendra.swamy@email.com	Customer Address	2025-07-30 15:08:45.512386	2025-07-30 15:08:45.51239	\N
08e13bf3-802f-4365-864b-04f225e033d7	005fa2e0-902e-4542-839f-04b73122e840	KATTA SAI RAMA KRISHNA	+91-9876543210	\N	katta.sai.rama.krishna@email.com	Customer Address	2025-07-30 15:08:45.569698	2025-07-30 15:08:45.569704	\N
59da6913-7edb-4de8-8a0d-6fedcc069179	005fa2e0-902e-4542-839f-04b73122e840	KAVALA RAMBABU	+91-9876543210	\N	kavala.rambabu@email.com	Customer Address	2025-07-30 15:08:45.62645	2025-07-30 15:08:45.626454	\N
99c137c2-44e9-4825-b968-8ab539c87177	005fa2e0-902e-4542-839f-04b73122e840	KCH VENKAT LAKSHMI	+91-9876543210	\N	kch.venkat.lakshmi@email.com	Customer Address	2025-07-30 15:08:45.683167	2025-07-30 15:08:45.683171	\N
398b2cc8-34ee-4cf8-ab87-10e5c98dcd98	005fa2e0-902e-4542-839f-04b73122e840	kch venkatalakshmi	+91-9876543210	\N	kch.venkatalakshmi@email.com	Customer Address	2025-07-30 15:08:45.740401	2025-07-30 15:08:45.740406	\N
65d238d9-970d-475d-907a-df0cbc1740e2	005fa2e0-902e-4542-839f-04b73122e840	KENGUVA SATYANARAYANA	+91-9876543210	\N	kenguva.satyanarayana@email.com	Customer Address	2025-07-30 15:08:45.797067	2025-07-30 15:08:45.797071	\N
b9c49222-4faa-414e-9727-46334e0e1632	005fa2e0-902e-4542-839f-04b73122e840	KOLA DHANRAJ	+91-9876543210	\N	kola.dhanraj@email.com	Customer Address	2025-07-30 15:08:45.853823	2025-07-30 15:08:45.853827	\N
cca8dab6-fffe-4ec5-abab-664869fa52cb	005fa2e0-902e-4542-839f-04b73122e840	KONDA NAGA SUBRAMANYAM MURALI KRISHNA	+91-9876543210	\N	konda.naga.subramanyam.murali.krishna@email.com	Customer Address	2025-07-30 15:08:45.910797	2025-07-30 15:08:45.910801	\N
c5ea3337-d692-49c4-8f86-54c95eafc3bb	005fa2e0-902e-4542-839f-04b73122e840	KOPPANAPUDI RAMBABU	+91-9876543210	\N	koppanapudi.rambabu@email.com	Customer Address	2025-07-30 15:08:45.967448	2025-07-30 15:08:45.967452	\N
e498d23c-536d-4168-af95-3eeee3302b77	005fa2e0-902e-4542-839f-04b73122e840	KOVVURI DHANA LAXMI	+91-9876543210	\N	kovvuri.dhana.laxmi@email.com	Customer Address	2025-07-30 15:08:46.024388	2025-07-30 15:08:46.024391	\N
c2a0a349-6244-4db3-87fe-3dd67e861a3b	005fa2e0-902e-4542-839f-04b73122e840	KOVVURI DHANALAKSHMI	+91-9876543210	\N	kovvuri.dhanalakshmi@email.com	Customer Address	2025-07-30 15:08:46.081704	2025-07-30 15:08:46.081708	\N
87ecda18-a893-494a-b746-b8cc5f899a20	005fa2e0-902e-4542-839f-04b73122e840	KOVVURI DHANALAXMI	+91-9876543210	\N	kovvuri.dhanalaxmi@email.com	Customer Address	2025-07-30 15:08:46.138503	2025-07-30 15:08:46.138507	\N
b38ae7bc-2348-42ea-9d93-fa3d141ea3f5	005fa2e0-902e-4542-839f-04b73122e840	MADDURI DURGA RAO	+91-9876543210	\N	madduri.durga.rao@email.com	Customer Address	2025-07-30 15:08:46.195351	2025-07-30 15:08:46.195356	\N
9cc67f25-f4f6-4a20-a502-099f7dc55214	005fa2e0-902e-4542-839f-04b73122e840	MADDURI DURGARAO	+91-9876543210	\N	madduri.durgarao@email.com	Customer Address	2025-07-30 15:08:46.252353	2025-07-30 15:08:46.252357	\N
18a19cc8-7258-4656-adf6-0e02f149df4b	005fa2e0-902e-4542-839f-04b73122e840	MAJJI ADINARAYANA	+91-9876543210	\N	majji.adinarayana@email.com	Customer Address	2025-07-30 15:08:46.310086	2025-07-30 15:08:46.310089	\N
76037e3d-ceb1-4fa7-94e5-35173de2f107	005fa2e0-902e-4542-839f-04b73122e840	MANUKONDA SRINU	+91-9876543210	\N	manukonda.srinu@email.com	Customer Address	2025-07-30 15:08:46.367129	2025-07-30 15:08:46.367133	\N
3f9a96da-af3d-4d70-bbb9-428c3d73e0cf	005fa2e0-902e-4542-839f-04b73122e840	MARAPATLA VEERAJU	+91-9876543210	\N	marapatla.veeraju@email.com	Customer Address	2025-07-30 15:08:46.425657	2025-07-30 15:08:46.425661	\N
84a566f0-a98d-45f2-9b31-0344a47d3536	005fa2e0-902e-4542-839f-04b73122e840	MARAPATLA VERAJU	+91-9876543210	\N	marapatla.veraju@email.com	Customer Address	2025-07-30 15:08:46.482527	2025-07-30 15:08:46.48253	\N
7637620e-c776-4fcf-834e-8e5e2000c3ab	005fa2e0-902e-4542-839f-04b73122e840	MARISETTI RAMANJANEYULU	+91-9876543210	\N	marisetti.ramanjaneyulu@email.com	Customer Address	2025-07-30 15:08:46.539399	2025-07-30 15:08:46.539403	\N
f7202f4e-6a13-4a08-9020-90da53353003	005fa2e0-902e-4542-839f-04b73122e840	MEDISETTI NAGAMANI	+91-9876543210	\N	medisetti.nagamani@email.com	Customer Address	2025-07-30 15:08:46.596305	2025-07-30 15:08:46.596309	\N
08d688e3-19a4-44be-8b57-fa1e2e80598f	005fa2e0-902e-4542-839f-04b73122e840	MEDTI NAGAMANI	+91-9876543210	\N	medti.nagamani@email.com	Customer Address	2025-07-30 15:08:46.653556	2025-07-30 15:08:46.65356	\N
4da385c7-7416-459b-b863-924a92775f83	005fa2e0-902e-4542-839f-04b73122e840	NARAMAMIDI SRINU	+91-9876543210	\N	naramamidi.srinu@email.com	Customer Address	2025-07-30 15:08:46.710319	2025-07-30 15:08:46.710322	\N
d1da587e-27be-4a4b-bbd9-cf6320f6e0b5	005fa2e0-902e-4542-839f-04b73122e840	NARNI SHANKAR RAO	+91-9876543210	\N	narni.shankar.rao@email.com	Customer Address	2025-07-30 15:08:46.767335	2025-07-30 15:08:46.76734	\N
3a53de45-4b08-40ad-a341-775991282113	005fa2e0-902e-4542-839f-04b73122e840	NARNI SHANKHAR RAO	+91-9876543210	\N	narni.shankhar.rao@email.com	Customer Address	2025-07-30 15:08:46.824179	2025-07-30 15:08:46.824183	\N
68d3043a-475e-4681-b8d4-a8ce5d5bede6	005fa2e0-902e-4542-839f-04b73122e840	NICHINAGOLLA VENKATA RAMANA	+91-9876543210	\N	nichinagolla.venkata.ramana@email.com	Customer Address	2025-07-30 15:08:46.881519	2025-07-30 15:08:46.881524	\N
db494bd6-9b3f-4118-8d5c-2f8c041efe76	005fa2e0-902e-4542-839f-04b73122e840	NICHINAKOLLA GANAPATHI	+91-9876543210	\N	nichinakolla.ganapathi@email.com	Customer Address	2025-07-30 15:08:46.938274	2025-07-30 15:08:46.938277	\N
c1944cf4-00be-4837-a596-8cbc141aeb40	005fa2e0-902e-4542-839f-04b73122e840	NICHINOKALA GANAPATHY	+91-9876543210	\N	nichinokala.ganapathy@email.com	Customer Address	2025-07-30 15:08:46.995212	2025-07-30 15:08:46.995217	\N
0b776384-895f-4989-895c-71957e78add5	005fa2e0-902e-4542-839f-04b73122e840	OLUSETTI VENKATESH	+91-9876543210	\N	olusetti.venkatesh@email.com	Customer Address	2025-07-30 15:08:47.052162	2025-07-30 15:08:47.052166	\N
c66e4261-e37e-42ae-8242-3db774ed39f0	005fa2e0-902e-4542-839f-04b73122e840	PAIDIMUKALA SURYACHANDARRAO	+91-9876543210	\N	paidimukala.suryachandarrao@email.com	Customer Address	2025-07-30 15:08:47.109065	2025-07-30 15:08:47.109069	\N
382fed8a-cd9e-4b33-beac-6eb441032184	005fa2e0-902e-4542-839f-04b73122e840	PAKKIRI RAMBABU(SR AGROS)	+91-9876543210	\N	pakkiri.rambabu(sr.agros)@email.com	Customer Address	2025-07-30 15:08:47.165989	2025-07-30 15:08:47.165993	\N
3cff917c-1c86-4450-a42a-64bcef02f39a	005fa2e0-902e-4542-839f-04b73122e840	PAMIREDDY VENKATA REDDY	+91-9876543210	\N	pamireddy.venkata.reddy@email.com	Customer Address	2025-07-30 15:08:47.22294	2025-07-30 15:08:47.222944	\N
0718b8cc-6906-4b3c-807f-3133d6d24d34	005fa2e0-902e-4542-839f-04b73122e840	PASUMARTHI VENKATA RAMANA 	+91-9876543210	\N	pasumarthi.venkata.ramana.@email.com	Customer Address	2025-07-30 15:08:47.280053	2025-07-30 15:08:47.280056	\N
a4739340-c62d-49bb-ae66-4c68bda1e789	005fa2e0-902e-4542-839f-04b73122e840	PASUPULETI ANIL	+91-9876543210	\N	pasupuleti.anil@email.com	Customer Address	2025-07-30 15:08:47.336879	2025-07-30 15:08:47.336883	\N
0666099f-1c30-41ea-9120-e17cc42c6f9a	005fa2e0-902e-4542-839f-04b73122e840	PASUPULETI BHAVANI SHANKAR	+91-9876543210	\N	pasupuleti.bhavani.shankar@email.com	Customer Address	2025-07-30 15:08:47.39386	2025-07-30 15:08:47.393864	\N
3417ea9e-879b-48fb-a8a9-51ff76697b17	005fa2e0-902e-4542-839f-04b73122e840	PEDDISETTI RATNALARAJU	+91-9876543210	\N	peddisetti.ratnalaraju@email.com	Customer Address	2025-07-30 15:08:47.450882	2025-07-30 15:08:47.450887	\N
ca02b5f6-bfe5-428a-94ca-f87ebd955a20	005fa2e0-902e-4542-839f-04b73122e840	PENTIBOYINA VENKAT LAKSHMI	+91-9876543210	\N	pentiboyina.venkat.lakshmi@email.com	Customer Address	2025-07-30 15:08:47.507931	2025-07-30 15:08:47.507935	\N
bacbe4dc-8479-43fa-8d1e-460113629b67	005fa2e0-902e-4542-839f-04b73122e840	PENTIBOYINA VENKAT LAXMI	+91-9876543210	\N	pentiboyina.venkat.laxmi@email.com	Customer Address	2025-07-30 15:08:47.564725	2025-07-30 15:08:47.564729	\N
cddf50c6-cd3d-4b87-9e00-5fcac920e3c4	005fa2e0-902e-4542-839f-04b73122e840	PENTIBOYINA VENKATLAKSHMI	+91-9876543210	\N	pentiboyina.venkatlakshmi@email.com	Customer Address	2025-07-30 15:08:47.621635	2025-07-30 15:08:47.621638	\N
e395f6ba-5dec-40bc-ad7c-2c5e4a4b191c	005fa2e0-902e-4542-839f-04b73122e840	PILLA BHULAKSHMI	+91-9876543210	\N	pilla.bhulakshmi@email.com	Customer Address	2025-07-30 15:08:47.678419	2025-07-30 15:08:47.678423	\N
702d41f7-60ff-4112-b1fe-ee147f8d4c55	005fa2e0-902e-4542-839f-04b73122e840	PILLA SOMESWAR RAO	+91-9876543210	\N	pilla.someswar.rao@email.com	Customer Address	2025-07-30 15:08:47.735339	2025-07-30 15:08:47.735343	\N
8c075030-1c9b-4135-99ff-1f112b5c0349	005fa2e0-902e-4542-839f-04b73122e840	PILLA SOMESWARAO	+91-9876543210	\N	pilla.someswarao@email.com	Customer Address	2025-07-30 15:08:47.792157	2025-07-30 15:08:47.792161	\N
d087e5a1-978b-4f6d-9a54-8554e4f4b659	005fa2e0-902e-4542-839f-04b73122e840	PILLA SOMESWARRAO	+91-9876543210	\N	pilla.someswarrao@email.com	Customer Address	2025-07-30 15:08:47.849249	2025-07-30 15:08:47.849253	\N
7d62d3c3-2730-406c-a239-271089c1f99e	005fa2e0-902e-4542-839f-04b73122e840	PILLI VISHNU MURTHY	+91-9876543210	\N	pilli.vishnu.murthy@email.com	Customer Address	2025-07-30 15:08:47.906078	2025-07-30 15:08:47.906083	\N
d72b274a-2f54-445b-849a-c713a4709aee	005fa2e0-902e-4542-839f-04b73122e840	PILLI VISHNUMURTHY	+91-9876543210	\N	pilli.vishnumurthy@email.com	Customer Address	2025-07-30 15:08:47.963032	2025-07-30 15:08:47.963037	\N
2c925ded-1116-4228-9133-29a247f98b7e	005fa2e0-902e-4542-839f-04b73122e840	REDNAM DURGA BHAVANI	+91-9876543210	\N	rednam.durga.bhavani@email.com	Customer Address	2025-07-30 15:08:48.020182	2025-07-30 15:08:48.020186	\N
04282e11-d93f-40a9-a06d-2afd5ae54ca2	005fa2e0-902e-4542-839f-04b73122e840	SIDDAGANI SRINU	+91-9876543210	\N	siddagani.srinu@email.com	Customer Address	2025-07-30 15:08:48.077149	2025-07-30 15:08:48.077162	\N
7272b501-e149-4952-a356-80810d920c76	005fa2e0-902e-4542-839f-04b73122e840	SIRIGISETTI PRASAD	+91-9876543210	\N	sirigisetti.prasad@email.com	Customer Address	2025-07-30 15:08:48.134071	2025-07-30 15:08:48.134075	\N
54194b19-5c77-454e-b720-56396da60719	005fa2e0-902e-4542-839f-04b73122e840	SOMISETTI MAHALAKSHMI	+91-9876543210	\N	somisetti.mahalakshmi@email.com	Customer Address	2025-07-30 15:08:48.19109	2025-07-30 15:08:48.191094	\N
19d35d9e-d882-44b3-b679-4ae368b393bb	005fa2e0-902e-4542-839f-04b73122e840	SOMMISETTI MAHALAKSHMI	+91-9876543210	\N	sommisetti.mahalakshmi@email.com	Customer Address	2025-07-30 15:08:48.248265	2025-07-30 15:08:48.24827	\N
0e63d1b3-bfdd-453e-b50f-4c226acf7807	005fa2e0-902e-4542-839f-04b73122e840	SRI ANJANEYAM CHC	+91-9876543210	\N	sri.anjaneyam.chc@email.com	Customer Address	2025-07-30 15:08:48.305113	2025-07-30 15:08:48.305117	\N
e3b418ba-435a-4f84-b6d0-e1a8f733e852	005fa2e0-902e-4542-839f-04b73122e840	SRI ANJANEYAM CHC (VEERAMALA PARAMESWARAO)	+91-9876543210	\N	sri.anjaneyam.chc.(veeramala.parameswarao)@email.com	Customer Address	2025-07-30 15:08:48.361972	2025-07-30 15:08:48.361976	\N
68c25623-7ef8-4813-9023-2356433cc168	005fa2e0-902e-4542-839f-04b73122e840	SRI HARI	+91-9876543210	\N	sri.hari@email.com	Customer Address	2025-07-30 15:08:48.418882	2025-07-30 15:08:48.418885	\N
3a4f434f-7ad4-4f11-bd3e-3c7d691be7fd	005fa2e0-902e-4542-839f-04b73122e840	SRI PAVANI CHC	+91-9876543210	\N	sri.pavani.chc@email.com	Customer Address	2025-07-30 15:08:48.47614	2025-07-30 15:08:48.476143	\N
9740bae1-bc7a-420b-aaaf-a6faef9c1348	005fa2e0-902e-4542-839f-04b73122e840	SRIHARI	+91-9876543210	\N	srihari@email.com	Customer Address	2025-07-30 15:08:48.533117	2025-07-30 15:08:48.533121	\N
b6b047be-690d-4dc4-a769-43b8ed719778	005fa2e0-902e-4542-839f-04b73122e840	TETALI SUBBI REDDY	+91-9876543210	\N	tetali.subbi.reddy@email.com	Customer Address	2025-07-30 15:08:48.59	2025-07-30 15:08:48.590004	\N
03122504-0a13-4956-aebd-48fb49584347	005fa2e0-902e-4542-839f-04b73122e840	THANINKI LAXMAN SURRENDRA	+91-9876543210	\N	thaninki.laxman.surrendra@email.com	Customer Address	2025-07-30 15:08:48.646921	2025-07-30 15:08:48.646925	\N
467070de-6ec7-4675-aa02-a701ac2fdfe7	005fa2e0-902e-4542-839f-04b73122e840	THOTA SRINIVAS	+91-9876543210	\N	thota.srinivas@email.com	Customer Address	2025-07-30 15:08:48.70409	2025-07-30 15:08:48.704093	\N
40287be8-f8ad-4733-b3bc-39baaca066ca	005fa2e0-902e-4542-839f-04b73122e840	VADLAMUDI UMADEVI	+91-9876543210	\N	vadlamudi.umadevi@email.com	Customer Address	2025-07-30 15:08:48.761074	2025-07-30 15:08:48.761077	\N
4a9637d3-65b7-43cb-8b8c-5d8b3e9272e2	005fa2e0-902e-4542-839f-04b73122e840	VADLAMUDI YEDUKONDALU(SR SGROS)	+91-9876543210	\N	vadlamudi.yedukondalu(sr.sgros)@email.com	Customer Address	2025-07-30 15:08:48.818119	2025-07-30 15:08:48.818124	\N
667fd9e0-4506-47de-8059-e44524ebc231	005fa2e0-902e-4542-839f-04b73122e840	VANAPALLI GANAPATHI	+91-9876543210	\N	vanapalli.ganapathi@email.com	Customer Address	2025-07-30 15:08:48.874885	2025-07-30 15:08:48.874889	\N
9c8a35b9-9472-4f44-909c-02b4f2c34d31	005fa2e0-902e-4542-839f-04b73122e840	VANAPALLI GANAPATHY	+91-9876543210	\N	vanapalli.ganapathy@email.com	Customer Address	2025-07-30 15:08:48.931817	2025-07-30 15:08:48.931821	\N
1da51341-d0f5-4860-afb9-1d1e4c8c8657	005fa2e0-902e-4542-839f-04b73122e840	VANDANI PRASAD	+91-9876543210	\N	vandani.prasad@email.com	Customer Address	2025-07-30 15:08:48.988683	2025-07-30 15:08:48.988687	\N
f238d869-9b4a-4c5e-a0c6-db181e89271f	005fa2e0-902e-4542-839f-04b73122e840	VARRI JANARDHAN RAO 	+91-9876543210	\N	varri.janardhan.rao.@email.com	Customer Address	2025-07-30 15:08:49.045839	2025-07-30 15:08:49.045844	\N
a51e5ac2-1f31-49e3-bdcd-18142cee55da	005fa2e0-902e-4542-839f-04b73122e840	VEERAGANDHAPU SATHISH	+91-9876543210	\N	veeragandhapu.sathish@email.com	Customer Address	2025-07-30 15:08:49.10342	2025-07-30 15:08:49.103424	\N
dca19ba2-b165-4cbd-b475-791d6d8ba698	005fa2e0-902e-4542-839f-04b73122e840	VEERAMALA SRINIVAS	+91-9876543210	\N	veeramala.srinivas@email.com	Customer Address	2025-07-30 15:08:49.160262	2025-07-30 15:08:49.160267	\N
28574d8d-a517-4937-a56b-790cdb73fd62	005fa2e0-902e-4542-839f-04b73122e840	VENDRA PEDDI RAJU	+91-9876543210	\N	vendra.peddi.raju@email.com	Customer Address	2025-07-30 15:08:49.217233	2025-07-30 15:08:49.217236	\N
310346d9-d3d8-4bd0-8ea8-1f3c30a8c3dc	005fa2e0-902e-4542-839f-04b73122e840	VENKATA SATISH (SR AGROS)	+91-9876543210	\N	venkata.satish.(sr.agros)@email.com	Customer Address	2025-07-30 15:08:49.274178	2025-07-30 15:08:49.274183	\N
fb5944c7-fa84-4b59-85e6-194c0f041736	005fa2e0-902e-4542-839f-04b73122e840	VERAMALLU DHANALAKSHMI	+91-9876543210	\N	veramallu.dhanalakshmi@email.com	Customer Address	2025-07-30 15:08:49.330997	2025-07-30 15:08:49.331001	\N
2f8992fe-f93e-4e05-8245-c6b9717b70e0	005fa2e0-902e-4542-839f-04b73122e840	Y.V.V.SATYANARAYANA	+91-9876543210	\N	y.v.v.satyanarayana@email.com	Customer Address	2025-07-30 15:08:49.38774	2025-07-30 15:08:49.387744	\N
6b191721-e01e-4eb0-8bc3-a9f23f105d58	005fa2e0-902e-4542-839f-04b73122e840	YARRAMSETI CHAKRAPANI	+91-9876543210	\N	yarramseti.chakrapani@email.com	Customer Address	2025-07-30 15:08:49.445064	2025-07-30 15:08:49.445069	\N
a680133b-3d40-4f9a-864a-9063df5ad1e4	005fa2e0-902e-4542-839f-04b73122e840	YARRAMSETTI CHAKRAPHANI	+91-9876543210	\N	yarramsetti.chakraphani@email.com	Customer Address	2025-07-30 15:08:49.501986	2025-07-30 15:08:49.501991	\N
9396e1b9-2bae-424f-9370-4598f2834359	005fa2e0-902e-4542-839f-04b73122e840	YERUBANDI SATISH	+91-9876543210	\N	yerubandi.satish@email.com	Customer Address	2025-07-30 15:08:49.559159	2025-07-30 15:08:49.559163	\N
\.


--
-- Data for Name: employee_evaluations; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.employee_evaluations (id, tenant_id, employee_id, evaluated_by, evaluation_date, period, date_of_joining, total_experience, can_load_unload_machine, can_harvest_machine, cutter_bar_section, feeder_bar_section, threshing_section, sieve_box_and_augers, grain_tank_and_augers, chassis_section, lubricants_oils, engine_section, others, overall_rating, comments, created_at, updated_at) FROM stdin;
vaAsYZ0zrLgM2B1mJG2XV	005fa2e0-902e-4542-839f-04b73122e840	iJotDyCZ2DdDPDH7vEWg4	12399c44-5ff2-4aed-8e3e-0a92c148f50c	2025-03-13	quarterly	2022-08-08	2Y - 7M - 5D	expert	expert	expert	expert	expert	expert	expert	expert	expert	expert	expert	excellent	Initial evaluation based on skill assessment. Employee joined 2022-08-08 with 2Y - 7M - 5D experience.	2025-07-31 03:47:12.052	2025-07-31 03:47:12.052
c8NqcCmzqokYrcWBy6Bam	005fa2e0-902e-4542-839f-04b73122e840	ZgF-uECKG7Ms_kIJZjLFh	12399c44-5ff2-4aed-8e3e-0a92c148f50c	2025-03-13	quarterly	2022-09-14	2Y - 5M - 29D	expert	moderate	moderate	expert	expert	expert	expert	expert	expert	expert	expert	good	Initial evaluation based on skill assessment. Employee joined 2022-09-14 with 2Y - 5M - 29D experience.	2025-07-31 03:47:12.261	2025-07-31 03:47:12.261
hrM1gAYQHmlhvHzci8BeH	005fa2e0-902e-4542-839f-04b73122e840	xtiEXIYi7idxoTQAvK6IL	12399c44-5ff2-4aed-8e3e-0a92c148f50c	2025-03-13	quarterly	2024-01-24	1Y - 1M - 17D	expert	training	training	moderate	moderate	moderate	moderate	moderate	moderate	cannot	training	good	Initial evaluation based on skill assessment. Employee joined 2024-01-24 with 1Y - 1M - 17D experience.	2025-07-31 03:47:12.463	2025-07-31 03:47:12.463
v_2ExTq_NlTRjHN-d_VLV	005fa2e0-902e-4542-839f-04b73122e840	BZKblJaw6K4YHejV1BME1	12399c44-5ff2-4aed-8e3e-0a92c148f50c	2025-03-13	quarterly	2024-11-01	4M - 12D	moderate	cannot	moderate	training	training	training	training	training	cannot	training	training	satisfactory	Initial evaluation based on skill assessment. Employee joined 2024-11-01 with 4M - 12D experience.	2025-07-31 03:47:12.669	2025-07-31 03:47:12.669
f_SbfDGDmfA-2zFgHfjCE	005fa2e0-902e-4542-839f-04b73122e840	OCPPZV3-m-cKxj2Ipiqxw	12399c44-5ff2-4aed-8e3e-0a92c148f50c	2025-03-13	quarterly	2024-11-06	4M - 7D	training	cannot	training	training	training	training	training	training	cannot	training	training	needs_improvement	Initial evaluation based on skill assessment. Employee joined 2024-11-06 with 4M - 7D experience.	2025-07-31 03:47:12.873	2025-07-31 03:47:12.873
KO2eXLUaf0KIVjUR-7XIN	005fa2e0-902e-4542-839f-04b73122e840	6VFV5lqrebETiHNzF3MG3	12399c44-5ff2-4aed-8e3e-0a92c148f50c	2025-03-13	quarterly	2024-09-19	5M - 22D	training	cannot	moderate	moderate	moderate	moderate	moderate	moderate	cannot	cannot	training	needs_improvement	Initial evaluation based on skill assessment. Employee joined 2024-09-19 with 5M - 22D experience.	2025-07-31 03:47:13.086	2025-07-31 03:47:13.086
kr42ay7yHT9_lR9yYBlGD	005fa2e0-902e-4542-839f-04b73122e840	emkFpZGiCfkC33gW6PnyV	12399c44-5ff2-4aed-8e3e-0a92c148f50c	2025-03-13	quarterly	2024-11-06	2M - 7D	training	cannot	training	training	training	training	training	training	training	training	training	needs_improvement	Initial evaluation based on skill assessment. Employee joined 2024-11-06 with 2M - 7D experience.	2025-07-31 03:47:13.287	2025-07-31 03:47:13.287
fHCWSwoYfd7TasZ_6nC6r	005fa2e0-902e-4542-839f-04b73122e840	KTZ-M4U4CjGSA7L2kLleG	12399c44-5ff2-4aed-8e3e-0a92c148f50c	2025-03-13	quarterly	2024-09-02	6M - 11D	training	cannot	training	training	training	training	training	training	training	cannot	cannot	needs_improvement	Initial evaluation based on skill assessment. Employee joined 2024-09-02 with 6M - 11D experience.	2025-07-31 03:47:13.49	2025-07-31 03:47:13.49
Cf43wEosAfQenR7tRfOBx	005fa2e0-902e-4542-839f-04b73122e840	_stikAVVcgqBuvHSxaZBF	12399c44-5ff2-4aed-8e3e-0a92c148f50c	2025-03-13	quarterly	2022-11-09	2Y - 4D	cannot	cannot	training	training	training	training	training	training	training	cannot	cannot	needs_improvement	Initial evaluation based on skill assessment. Employee joined 2022-11-09 with 2Y - 4D experience.	2025-07-31 03:47:13.696	2025-07-31 03:47:13.696
_jGpZ79ruD1_x53ABC4aa	005fa2e0-902e-4542-839f-04b73122e840	2VsHBLUGn6YxZFYelst_0	12399c44-5ff2-4aed-8e3e-0a92c148f50c	2025-03-13	quarterly	2024-07-01	8M - 12D	training	cannot	training	training	training	training	training	training	training	cannot	training	needs_improvement	Initial evaluation based on skill assessment. Employee joined 2024-07-01 with 8M - 12D experience.	2025-07-31 03:47:13.899	2025-07-31 03:47:13.899
\.


--
-- Data for Name: inventory; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.inventory (id, tenant_id, part_number, part_name, category, current_stock, min_stock, supplier, created_at, updated_at) FROM stdin;
373c43dc-7681-4052-905a-fffd2c4632eb	005fa2e0-902e-4542-839f-04b73122e840	YM-001	AIR FILTER	Filters & Fluids	50	5	Yang Motors Parts Division	2025-07-30 15:23:04.481738	2025-07-30 15:23:04.481743
da41f049-166f-4550-9fc1-49d00b3a8cc3	005fa2e0-902e-4542-839f-04b73122e840	YM-002	AXLE COVER	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:04.545841	2025-07-30 15:23:04.545846
d8f7dc8a-2816-475c-b136-75424524e482	005fa2e0-902e-4542-839f-04b73122e840	YM-003	AXLE NUT	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:04.609931	2025-07-30 15:23:04.609936
b4a0ff2b-f44e-4429-ba19-93ca5a444580	005fa2e0-902e-4542-839f-04b73122e840	YM-004	BATTERY TERMINAL	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:04.668998	2025-07-30 15:23:04.669003
231250c6-afa1-4491-ba9e-b2f18dc5c2f0	005fa2e0-902e-4542-839f-04b73122e840	YM-005	BEARING	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:04.727364	2025-07-30 15:23:04.727368
0d2fc6a6-5d04-4869-9ed2-a3f9df01d5ad	005fa2e0-902e-4542-839f-04b73122e840	YM-006	BELT	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:04.786434	2025-07-30 15:23:04.786439
08613bef-992b-4b78-87c1-99b66fd06b7b	005fa2e0-902e-4542-839f-04b73122e840	YM-007	BELT GUARD	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:04.847696	2025-07-30 15:23:04.8477
4d366ec1-3797-4918-b142-965f7657fad6	005fa2e0-902e-4542-839f-04b73122e840	YM-008	BLADE	Cutting Components	25	5	Yang Motors Parts Division	2025-07-30 15:23:04.906143	2025-07-30 15:23:04.906148
ece92dbd-a2c9-484e-a1e9-ba185bf1e858	005fa2e0-902e-4542-839f-04b73122e840	YM-009	BLADE HUB	Cutting Components	25	5	Yang Motors Parts Division	2025-07-30 15:23:04.965029	2025-07-30 15:23:04.965033
9eb9911c-0408-4f8b-a011-bf3c9f1e33cc	005fa2e0-902e-4542-839f-04b73122e840	YM-010	BLADE PLATE	Cutting Components	25	5	Yang Motors Parts Division	2025-07-30 15:23:05.023491	2025-07-30 15:23:05.023496
701ea907-b1b8-47ec-a62c-0e799673a3f2	005fa2e0-902e-4542-839f-04b73122e840	YM-011	BLADE SHAFT	Transmission & Brakes	25	5	Yang Motors Parts Division	2025-07-30 15:23:05.081962	2025-07-30 15:23:05.081967
60aa7b0f-00a3-4d92-8962-1a4aa2ab1558	005fa2e0-902e-4542-839f-04b73122e840	YM-012	BRAKE	Transmission & Brakes	25	5	Yang Motors Parts Division	2025-07-30 15:23:05.140239	2025-07-30 15:23:05.140244
9540ae2f-e446-447f-b4d5-5235da7f46d7	005fa2e0-902e-4542-839f-04b73122e840	YM-013	BRAKE LEVER	Transmission & Brakes	25	5	Yang Motors Parts Division	2025-07-30 15:23:05.198525	2025-07-30 15:23:05.198529
430d42ba-04e1-4e62-a079-2bbbcf31a839	005fa2e0-902e-4542-839f-04b73122e840	YM-014	BRACKET	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:05.25695	2025-07-30 15:23:05.256954
f3bdbcab-1a52-4ff8-8e21-5ffc408cc0c3	005fa2e0-902e-4542-839f-04b73122e840	YM-015	BRASS JET	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:05.315207	2025-07-30 15:23:05.315212
def0df9e-abbf-4f9d-9bc8-031e86d0689a	005fa2e0-902e-4542-839f-04b73122e840	YM-016	BRUSH SET	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:05.373478	2025-07-30 15:23:05.373482
d5f536cc-5ada-4e6d-861e-f6e6facb7e66	005fa2e0-902e-4542-839f-04b73122e840	YM-017	BUCKLE	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:05.432135	2025-07-30 15:23:05.43214
eafa2a46-575e-41f4-a75d-ea5ab9f819d8	005fa2e0-902e-4542-839f-04b73122e840	YM-018	BUMPER	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:05.49076	2025-07-30 15:23:05.490765
f5b2324c-2995-4642-9231-7697972f23e6	005fa2e0-902e-4542-839f-04b73122e840	YM-019	BUSH	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:05.549349	2025-07-30 15:23:05.549354
43e31d13-0971-4f29-a2ce-e870063e7082	005fa2e0-902e-4542-839f-04b73122e840	YM-020	BUSH KIT	General Parts	10	5	Yang Motors Parts Division	2025-07-30 15:23:05.607584	2025-07-30 15:23:05.607588
4d0e60b0-838f-481c-be22-c5cc0cd74dfe	005fa2e0-902e-4542-839f-04b73122e840	YM-021	CABLE	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:05.667107	2025-07-30 15:23:05.66711
52d111c4-3378-4923-9e5a-d121b623b643	005fa2e0-902e-4542-839f-04b73122e840	YM-022	CABLE ADJUSTER	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:05.725327	2025-07-30 15:23:05.725332
3058244a-77b7-4558-a74d-36e6db6e2168	005fa2e0-902e-4542-839f-04b73122e840	YM-023	CARBURETOR	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:05.78396	2025-07-30 15:23:05.783965
1e77b152-9ece-4a18-82dc-4cf19d5e17a7	005fa2e0-902e-4542-839f-04b73122e840	YM-024	CARBURETOR KIT	General Parts	10	5	Yang Motors Parts Division	2025-07-30 15:23:05.842193	2025-07-30 15:23:05.842197
4b6e98dd-c2c7-4e0b-8801-86c9ed4171ec	005fa2e0-902e-4542-839f-04b73122e840	YM-025	CARBURETOR REPAIR KIT	Filters & Fluids	10	5	Yang Motors Parts Division	2025-07-30 15:23:05.900571	2025-07-30 15:23:05.900576
5d47e37d-4a81-4aa6-8b3e-0b74a94a8045	005fa2e0-902e-4542-839f-04b73122e840	YM-026	CHAIN	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:05.958629	2025-07-30 15:23:05.958633
db9edb4b-ad15-4b74-96b1-850530393d0b	005fa2e0-902e-4542-839f-04b73122e840	YM-027	CHAIN COVER	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:06.016995	2025-07-30 15:23:06.016999
6d834ee5-adcb-4f5a-9677-553593146a2f	005fa2e0-902e-4542-839f-04b73122e840	YM-028	CHAIN GUARD	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:06.075775	2025-07-30 15:23:06.07578
39c1d1fb-3b69-45cc-aca9-5d38fdc35f66	005fa2e0-902e-4542-839f-04b73122e840	YM-029	CHOKE LEVER	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:06.134609	2025-07-30 15:23:06.134614
00858cec-a671-4239-ae8e-34fdb26f646d	005fa2e0-902e-4542-839f-04b73122e840	YM-030	CLAMP	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:06.192908	2025-07-30 15:23:06.192912
59e03a68-e499-4dc7-9670-6b9e44c5f1c2	005fa2e0-902e-4542-839f-04b73122e840	YM-031	CLUTCH	Transmission & Brakes	25	5	Yang Motors Parts Division	2025-07-30 15:23:06.251455	2025-07-30 15:23:06.25146
8164a1d9-ca88-400b-ba65-f4f306ad8447	005fa2e0-902e-4542-839f-04b73122e840	YM-032	CLUTCH ASSEMBLY	Transmission & Brakes	25	5	Yang Motors Parts Division	2025-07-30 15:23:06.309833	2025-07-30 15:23:06.309848
07396782-58ec-4669-a038-8c6a34d731fb	005fa2e0-902e-4542-839f-04b73122e840	YM-033	CLUTCH CABLE	Transmission & Brakes	25	5	Yang Motors Parts Division	2025-07-30 15:23:06.369371	2025-07-30 15:23:06.369376
aac455c5-42fc-4645-90d1-ed96f5072569	005fa2e0-902e-4542-839f-04b73122e840	YM-034	CLUTCH HUB	Transmission & Brakes	25	5	Yang Motors Parts Division	2025-07-30 15:23:06.428188	2025-07-30 15:23:06.428192
fd4a96b4-2297-46db-8219-7b17fa37cd58	005fa2e0-902e-4542-839f-04b73122e840	YM-035	COIL	Filters & Fluids	25	5	Yang Motors Parts Division	2025-07-30 15:23:06.486372	2025-07-30 15:23:06.486376
436812e5-0bf4-4cf4-9fe2-e85ecae2f6a5	005fa2e0-902e-4542-839f-04b73122e840	YM-036	CONNECTING ROD	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:06.544837	2025-07-30 15:23:06.544841
90ee4869-eb7b-4de8-a3d7-05296309df99	005fa2e0-902e-4542-839f-04b73122e840	YM-037	CONTAINER	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:06.603293	2025-07-30 15:23:06.603298
07e824af-93ed-4195-91d6-bc9d1bd00904	005fa2e0-902e-4542-839f-04b73122e840	YM-038	COVER	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:06.662117	2025-07-30 15:23:06.662122
6b631f85-fa9e-4bd1-9c1b-17a950bf046e	005fa2e0-902e-4542-839f-04b73122e840	YM-039	CRANK SHAFT	Engine Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:06.720289	2025-07-30 15:23:06.720293
46c1006d-9272-429f-8ffb-11ae96ebff3f	005fa2e0-902e-4542-839f-04b73122e840	YM-040	CUTTER BAR	Cutting Components	25	5	Yang Motors Parts Division	2025-07-30 15:23:06.778618	2025-07-30 15:23:06.778623
8b1897a9-86e1-4d39-aa3c-ba4205c986e7	005fa2e0-902e-4542-839f-04b73122e840	YM-064	FAN IMPELLER	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:08.189414	2025-07-30 15:23:08.189418
233b98a8-4c96-42a6-b6df-5a9928ce5eeb	005fa2e0-902e-4542-839f-04b73122e840	YM-041	CUTTER GEAR	Transmission & Brakes	25	5	Yang Motors Parts Division	2025-07-30 15:23:06.837222	2025-07-30 15:23:06.837226
d384ae02-5c9b-4459-b69e-cd2ba6331940	005fa2e0-902e-4542-839f-04b73122e840	YM-042	CUTTER SHAFT	Transmission & Brakes	25	5	Yang Motors Parts Division	2025-07-30 15:23:06.895491	2025-07-30 15:23:06.895496
432a7fcd-5875-4145-8518-3e5d0021bdf0	005fa2e0-902e-4542-839f-04b73122e840	YM-043	CUTTING BLADE	Cutting Components	25	5	Yang Motors Parts Division	2025-07-30 15:23:06.95404	2025-07-30 15:23:06.954044
94dcd3e5-4326-44c0-9431-03012234695d	005fa2e0-902e-4542-839f-04b73122e840	YM-044	CYLINDER BLOCK	Engine Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:07.019301	2025-07-30 15:23:07.019305
f3dbb796-a00e-4160-b0c0-a44de2af54d3	005fa2e0-902e-4542-839f-04b73122e840	YM-045	CYLINDER HEAD	Engine Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:07.077759	2025-07-30 15:23:07.077765
e3854520-8c8c-44c3-8751-5c358a58fa48	005fa2e0-902e-4542-839f-04b73122e840	YM-046	DIODE	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:07.135987	2025-07-30 15:23:07.135992
df1edfc0-1b0a-4d18-96b2-e23129b562fc	005fa2e0-902e-4542-839f-04b73122e840	YM-047	DIP STICK	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:07.194454	2025-07-30 15:23:07.194458
3e31ed55-9c2c-4ebb-b43a-2e954d0a202d	005fa2e0-902e-4542-839f-04b73122e840	YM-048	DRAG BAR	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:07.252827	2025-07-30 15:23:07.252833
0051ba16-3a2b-4deb-8326-ae4b2ba85f56	005fa2e0-902e-4542-839f-04b73122e840	YM-049	DRIVE GEAR	Transmission & Brakes	25	5	Yang Motors Parts Division	2025-07-30 15:23:07.311145	2025-07-30 15:23:07.311151
c3b3619e-98b3-48e3-af24-ce40aa0428c1	005fa2e0-902e-4542-839f-04b73122e840	YM-050	DRIVE SHAFT	Transmission & Brakes	25	5	Yang Motors Parts Division	2025-07-30 15:23:07.369332	2025-07-30 15:23:07.369336
f15fd05c-21b5-4da8-bf2a-9851b5c552d2	005fa2e0-902e-4542-839f-04b73122e840	YM-051	DRUM	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:07.427715	2025-07-30 15:23:07.42772
0d8a2e07-951e-4b7d-a0a0-cecbc9ecf76d	005fa2e0-902e-4542-839f-04b73122e840	YM-052	DRUM BRAKE	Transmission & Brakes	25	5	Yang Motors Parts Division	2025-07-30 15:23:07.485901	2025-07-30 15:23:07.485906
4a278ff6-e61e-47ae-a711-112846183eb5	005fa2e0-902e-4542-839f-04b73122e840	YM-053	DRUM PLATE	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:07.544367	2025-07-30 15:23:07.544372
cdc140b8-9c94-413b-8861-c1de9240cab3	005fa2e0-902e-4542-839f-04b73122e840	YM-054	DRUM WHEEL	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:07.60266	2025-07-30 15:23:07.602665
729ebfa8-37ac-4594-8d4b-9622197acfbe	005fa2e0-902e-4542-839f-04b73122e840	YM-055	DUCT	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:07.661518	2025-07-30 15:23:07.661523
6e468637-2bcf-4174-a962-63722206245f	005fa2e0-902e-4542-839f-04b73122e840	YM-056	DUST COVER	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:07.721027	2025-07-30 15:23:07.721031
c67b2b67-180c-4596-8155-e59116c8d095	005fa2e0-902e-4542-839f-04b73122e840	YM-057	ELBOW	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:07.77966	2025-07-30 15:23:07.779664
c2577bed-edcd-45f1-aae0-83d50848bc49	005fa2e0-902e-4542-839f-04b73122e840	YM-058	ENGINE	Engine Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:07.837995	2025-07-30 15:23:07.837999
bd6ca54d-0952-4514-a003-20c5da4fa8c8	005fa2e0-902e-4542-839f-04b73122e840	YM-059	ENGINE COVER	Engine Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:07.89637	2025-07-30 15:23:07.896376
7023394d-9e52-41fc-b81d-61e0f6c69969	005fa2e0-902e-4542-839f-04b73122e840	YM-060	ENGINE GUARD	Engine Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:07.954859	2025-07-30 15:23:07.954863
cef52cf0-69d7-474a-bffc-22654be0d1f1	005fa2e0-902e-4542-839f-04b73122e840	YM-061	EXHAUST PIPE	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:08.013317	2025-07-30 15:23:08.013322
07097988-3ac9-442b-96ea-8b2817fbf463	005fa2e0-902e-4542-839f-04b73122e840	YM-062	FAN	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:08.071696	2025-07-30 15:23:08.0717
a769c5df-d75c-4d8f-b484-f5431042bdd5	005fa2e0-902e-4542-839f-04b73122e840	YM-063	FAN COVER	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:08.131323	2025-07-30 15:23:08.131327
66108e09-11f0-4471-9a18-d234a3b4a3bc	005fa2e0-902e-4542-839f-04b73122e840	YM-065	FASTENER	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:08.247722	2025-07-30 15:23:08.247726
dfebeb3b-36bf-4ad8-8dd6-fcb2a0073eb8	005fa2e0-902e-4542-839f-04b73122e840	YM-066	FILTER	Filters & Fluids	25	5	Yang Motors Parts Division	2025-07-30 15:23:08.306122	2025-07-30 15:23:08.306126
1b94bc97-dd35-4609-b887-7bd32ac2e22d	005fa2e0-902e-4542-839f-04b73122e840	YM-067	FILTER ELEMENT	Filters & Fluids	25	5	Yang Motors Parts Division	2025-07-30 15:23:08.364926	2025-07-30 15:23:08.36493
62fcbd58-0d4e-41a4-9d07-0ed4d2913be8	005fa2e0-902e-4542-839f-04b73122e840	YM-068	FILTER KIT	Filters & Fluids	10	5	Yang Motors Parts Division	2025-07-30 15:23:08.423181	2025-07-30 15:23:08.423186
d0984f05-4b3c-49a8-aacc-962c169f616f	005fa2e0-902e-4542-839f-04b73122e840	YM-069	FUEL CAP	Filters & Fluids	25	5	Yang Motors Parts Division	2025-07-30 15:23:08.481952	2025-07-30 15:23:08.481956
386c2bc7-f1b3-41fd-b430-f1e057181262	005fa2e0-902e-4542-839f-04b73122e840	YM-070	FUEL COCK	Filters & Fluids	25	5	Yang Motors Parts Division	2025-07-30 15:23:08.540227	2025-07-30 15:23:08.540231
db76e8a7-07d9-4b71-a208-942f69e4a861	005fa2e0-902e-4542-839f-04b73122e840	YM-071	FUEL FILTER	Filters & Fluids	50	5	Yang Motors Parts Division	2025-07-30 15:23:08.598661	2025-07-30 15:23:08.598666
e5a32031-2c3a-4e67-b6b1-3aa839e3ccfa	005fa2e0-902e-4542-839f-04b73122e840	YM-072	FUEL PIPE	Filters & Fluids	25	5	Yang Motors Parts Division	2025-07-30 15:23:08.656991	2025-07-30 15:23:08.656996
193f826d-553c-4be9-9e75-d8ad21e1116a	005fa2e0-902e-4542-839f-04b73122e840	YM-073	FUEL TANK	Filters & Fluids	25	5	Yang Motors Parts Division	2025-07-30 15:23:08.715271	2025-07-30 15:23:08.715275
e639b2d6-42a4-4e17-b595-ed9f05d7b87e	005fa2e0-902e-4542-839f-04b73122e840	YM-074	FUSE	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:08.773813	2025-07-30 15:23:08.773816
a903bef1-d415-4188-baee-0b9101e0def0	005fa2e0-902e-4542-839f-04b73122e840	YM-075	GASKET	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:08.832191	2025-07-30 15:23:08.832196
f08035a2-bcdc-4db2-b2b1-a4bdd741b39a	005fa2e0-902e-4542-839f-04b73122e840	YM-076	GASKET KIT	General Parts	10	5	Yang Motors Parts Division	2025-07-30 15:23:08.890706	2025-07-30 15:23:08.890772
0c360884-06fe-4272-a468-7b1194e0062c	005fa2e0-902e-4542-839f-04b73122e840	YM-077	GEAR	Transmission & Brakes	25	5	Yang Motors Parts Division	2025-07-30 15:23:08.952952	2025-07-30 15:23:08.952956
c5327274-0ba1-4574-b70f-27ba68d9e85e	005fa2e0-902e-4542-839f-04b73122e840	YM-078	GEAR BOX	Transmission & Brakes	25	5	Yang Motors Parts Division	2025-07-30 15:23:09.011386	2025-07-30 15:23:09.011396
c65a660f-75f1-4ef1-adf1-83d065bafb94	005fa2e0-902e-4542-839f-04b73122e840	YM-079	GOVERNOR	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:09.069912	2025-07-30 15:23:09.069917
cbc2dca2-617d-45c9-bbca-fad30a53de2c	005fa2e0-902e-4542-839f-04b73122e840	YM-080	GOVERNOR LEVER	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:09.128309	2025-07-30 15:23:09.128313
ab3439cc-c1e2-421f-b9a7-4bd823708f5a	005fa2e0-902e-4542-839f-04b73122e840	YM-081	GRASS COVER	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:09.186471	2025-07-30 15:23:09.186475
50c62ab3-2713-4915-bf6b-e89d1340c8a3	005fa2e0-902e-4542-839f-04b73122e840	YM-082	GRIP	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:09.244857	2025-07-30 15:23:09.244862
bb853993-30bb-4c73-aa73-fccd77f31cda	005fa2e0-902e-4542-839f-04b73122e840	YM-083	GUARD	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:09.303165	2025-07-30 15:23:09.303169
c3ab4d67-4330-4bbd-8643-d40c086e0e64	005fa2e0-902e-4542-839f-04b73122e840	YM-084	HANDLE	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:09.361789	2025-07-30 15:23:09.361793
7b023cac-890d-4e3e-b529-11b49a0d2a42	005fa2e0-902e-4542-839f-04b73122e840	YM-085	HANDLE BAR	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:09.420422	2025-07-30 15:23:09.420428
82a4e490-2e78-4b51-84a9-fdc90b963232	005fa2e0-902e-4542-839f-04b73122e840	YM-086	HANDLE GRIP	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:09.478756	2025-07-30 15:23:09.47876
d503cc2d-0aeb-47c5-a916-934106cb4f6e	005fa2e0-902e-4542-839f-04b73122e840	YM-087	HANDLE LEVER	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:09.53707	2025-07-30 15:23:09.537074
89cfb268-14b8-4f5f-9e19-9eb2f6caff16	005fa2e0-902e-4542-839f-04b73122e840	YM-088	HARNESS	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:09.595258	2025-07-30 15:23:09.595263
36ae0bda-a109-4539-9d7a-6366a12c17ad	005fa2e0-902e-4542-839f-04b73122e840	YM-089	HEAD GASKET	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:09.653606	2025-07-30 15:23:09.65361
457cf786-a034-434a-956b-a518dcaab793	005fa2e0-902e-4542-839f-04b73122e840	YM-090	HEADLIGHT	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:09.712015	2025-07-30 15:23:09.71202
68806d64-5705-4f5c-819c-41de778a15fe	005fa2e0-902e-4542-839f-04b73122e840	YM-091	HEX NUT	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:09.770315	2025-07-30 15:23:09.770319
934ba1ca-35a6-4614-8167-e5e47fe5d3f3	005fa2e0-902e-4542-839f-04b73122e840	YM-092	HOSE	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:09.828513	2025-07-30 15:23:09.828518
2c457239-4224-4a69-9e82-02b999db0359	005fa2e0-902e-4542-839f-04b73122e840	YM-093	HOUSING	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:09.887271	2025-07-30 15:23:09.887276
81bb62ed-f3ba-410a-af3b-970d83935196	005fa2e0-902e-4542-839f-04b73122e840	YM-094	IGNITION COIL	Filters & Fluids	25	5	Yang Motors Parts Division	2025-07-30 15:23:09.945902	2025-07-30 15:23:09.945907
e46dd578-0b95-41d2-acfd-a0299f6e2f36	005fa2e0-902e-4542-839f-04b73122e840	YM-095	IMPELLER	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:10.004386	2025-07-30 15:23:10.00439
cf17c076-1b34-4095-8861-649e22fa9cb9	005fa2e0-902e-4542-839f-04b73122e840	YM-096	INLET PIPE	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:10.062954	2025-07-30 15:23:10.062958
e4b242cb-c190-4dd6-a83b-5ed5cd3501ac	005fa2e0-902e-4542-839f-04b73122e840	YM-097	JOINT	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:10.121872	2025-07-30 15:23:10.121876
ecbf3052-ae11-4ca5-b141-b26032221e1a	005fa2e0-902e-4542-839f-04b73122e840	YM-098	JOINT KIT	General Parts	10	5	Yang Motors Parts Division	2025-07-30 15:23:10.180185	2025-07-30 15:23:10.18019
95cda41f-a106-4d6f-9fbb-46344785c005	005fa2e0-902e-4542-839f-04b73122e840	YM-099	KEY	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:10.238559	2025-07-30 15:23:10.238563
df9c53f3-919b-41ae-adb0-bd77cc1ab7c0	005fa2e0-902e-4542-839f-04b73122e840	YM-100	KEY SWITCH	Electrical	25	5	Yang Motors Parts Division	2025-07-30 15:23:10.296948	2025-07-30 15:23:10.296952
e95557a4-cf20-432d-997f-05953c5ec5d0	005fa2e0-902e-4542-839f-04b73122e840	YM-101	KNOB	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:10.355204	2025-07-30 15:23:10.355209
782fa5f6-5d71-4fad-ac4c-27d692eed27f	005fa2e0-902e-4542-839f-04b73122e840	YM-102	LABEL	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:10.413668	2025-07-30 15:23:10.413673
a391a2ef-41a7-4ac6-b22f-d942afb7529e	005fa2e0-902e-4542-839f-04b73122e840	YM-103	LEVER	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:10.471995	2025-07-30 15:23:10.471999
b3a916e4-c709-489d-a60c-14eaf13c54ee	005fa2e0-902e-4542-839f-04b73122e840	YM-104	LOCK	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:10.530435	2025-07-30 15:23:10.530439
6c0444a1-2a9e-4c2a-9b9f-37e5a1ef76bc	005fa2e0-902e-4542-839f-04b73122e840	YM-105	MAGNETO	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:10.588782	2025-07-30 15:23:10.588786
977ead36-aae8-420e-95bb-ecd3bb8068a0	005fa2e0-902e-4542-839f-04b73122e840	YM-106	MAIN SWITCH	Electrical	25	5	Yang Motors Parts Division	2025-07-30 15:23:10.646915	2025-07-30 15:23:10.646919
ad991e8f-8690-4532-8746-6178ce270d1f	005fa2e0-902e-4542-839f-04b73122e840	YM-107	MANIFOLD	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:10.705049	2025-07-30 15:23:10.705053
47508f00-46d5-45e1-8b95-d752361ca2dd	005fa2e0-902e-4542-839f-04b73122e840	YM-108	MESH	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:10.763243	2025-07-30 15:23:10.763248
1f0c0271-c15b-4959-955c-533eb9609b16	005fa2e0-902e-4542-839f-04b73122e840	YM-109	MUFFLER	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:10.821515	2025-07-30 15:23:10.821519
54e7a2a5-9b75-49cb-8df2-8f59c0c17887	005fa2e0-902e-4542-839f-04b73122e840	YM-110	NUT	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:10.880026	2025-07-30 15:23:10.880031
2812efb7-60dd-44b0-92fd-2aeb9e480e00	005fa2e0-902e-4542-839f-04b73122e840	YM-111	OIL CAP	Filters & Fluids	25	5	Yang Motors Parts Division	2025-07-30 15:23:10.938274	2025-07-30 15:23:10.938278
2d0a35f7-81e3-4068-ae98-acff49b27405	005fa2e0-902e-4542-839f-04b73122e840	YM-112	OIL FILTER	Filters & Fluids	50	5	Yang Motors Parts Division	2025-07-30 15:23:10.996751	2025-07-30 15:23:10.996756
1b0b584d-627e-45fa-83aa-b6a12b685418	005fa2e0-902e-4542-839f-04b73122e840	YM-113	OIL PIPE	Filters & Fluids	25	5	Yang Motors Parts Division	2025-07-30 15:23:11.05509	2025-07-30 15:23:11.055094
1f057c82-8055-4eb7-aea7-9ec665a1d87c	005fa2e0-902e-4542-839f-04b73122e840	YM-114	OIL PUMP	Filters & Fluids	25	5	Yang Motors Parts Division	2025-07-30 15:23:11.114211	2025-07-30 15:23:11.114215
0d2c0cb0-af02-4994-9dac-98b46140d08b	005fa2e0-902e-4542-839f-04b73122e840	YM-115	OIL SEAL	Filters & Fluids	25	5	Yang Motors Parts Division	2025-07-30 15:23:11.172499	2025-07-30 15:23:11.172503
fdf1a6be-6b3c-4982-82f6-33541b73b829	005fa2e0-902e-4542-839f-04b73122e840	YM-116	OIL TANK	Filters & Fluids	25	5	Yang Motors Parts Division	2025-07-30 15:23:11.23076	2025-07-30 15:23:11.230764
81067f0c-b446-4b5d-b057-5e1eb2105f44	005fa2e0-902e-4542-839f-04b73122e840	YM-117	PAD	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:11.290252	2025-07-30 15:23:11.290256
5a5209fc-a42e-4e78-a26e-160bf210c880	005fa2e0-902e-4542-839f-04b73122e840	YM-118	PIN	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:11.348857	2025-07-30 15:23:11.348861
854c49b1-d570-4f2a-a75a-dc7553ae12d4	005fa2e0-902e-4542-839f-04b73122e840	YM-119	PIPE	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:11.407506	2025-07-30 15:23:11.407511
f228bae3-8ced-41f2-9ec4-9b5332bc9095	005fa2e0-902e-4542-839f-04b73122e840	YM-120	PISTON	Engine Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:11.46576	2025-07-30 15:23:11.465765
971918db-831d-41f0-be43-4d5b11c541f6	005fa2e0-902e-4542-839f-04b73122e840	YM-121	PISTON KIT	Engine Parts	10	5	Yang Motors Parts Division	2025-07-30 15:23:11.524236	2025-07-30 15:23:11.524241
c6b3bac8-a59e-4c80-8b9d-1252c072ebc3	005fa2e0-902e-4542-839f-04b73122e840	YM-122	PISTON RING	Engine Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:11.582514	2025-07-30 15:23:11.582519
7c1f1ba7-f6a8-4fad-adda-17e8040465d4	005fa2e0-902e-4542-839f-04b73122e840	YM-123	PLATE	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:11.641153	2025-07-30 15:23:11.641158
76c0e062-8f63-4a49-9413-6dd483e0b18d	005fa2e0-902e-4542-839f-04b73122e840	YM-124	PLUG	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:11.699504	2025-07-30 15:23:11.699508
c50035f8-b3b3-4e41-bd24-a805b56a17ff	005fa2e0-902e-4542-839f-04b73122e840	YM-125	PLUG CAP	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:11.757801	2025-07-30 15:23:11.757805
135c0530-fe68-4231-b7dc-46f65a654c92	005fa2e0-902e-4542-839f-04b73122e840	YM-126	PULLEY	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:11.8166	2025-07-30 15:23:11.816605
d3f7080b-bb9b-4821-982e-3be433cd1df5	005fa2e0-902e-4542-839f-04b73122e840	YM-127	RATCHET	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:11.874942	2025-07-30 15:23:11.874946
ef471744-74ff-4d0d-894f-9214cd021f37	005fa2e0-902e-4542-839f-04b73122e840	YM-128	RECOIL	Filters & Fluids	25	5	Yang Motors Parts Division	2025-07-30 15:23:11.933231	2025-07-30 15:23:11.933236
c08ce707-9ce6-4e9c-9e67-ac188e2f77d9	005fa2e0-902e-4542-839f-04b73122e840	YM-129	RECOIL STARTER	Filters & Fluids	25	5	Yang Motors Parts Division	2025-07-30 15:23:11.991779	2025-07-30 15:23:11.991783
020343d0-dc66-48b7-b524-c91ccf4b5225	005fa2e0-902e-4542-839f-04b73122e840	YM-130	REED VALVE	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:12.050036	2025-07-30 15:23:12.05004
3db24f05-11d6-403e-80d4-254ea3d1ac96	005fa2e0-902e-4542-839f-04b73122e840	YM-131	REFLECTOR	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:12.108395	2025-07-30 15:23:12.1084
08e20e4b-921f-479f-ba37-318c24113de7	005fa2e0-902e-4542-839f-04b73122e840	YM-132	REGULATOR	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:12.166801	2025-07-30 15:23:12.166805
07650d34-6e52-4089-819d-497cf8893c66	005fa2e0-902e-4542-839f-04b73122e840	YM-133	RIM	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:12.224916	2025-07-30 15:23:12.22492
5d864772-f57a-474d-8f55-daa74de0c279	005fa2e0-902e-4542-839f-04b73122e840	YM-134	RING	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:12.28312	2025-07-30 15:23:12.283124
652c6c75-e3d3-4e7d-9ccf-23a1446c2c72	005fa2e0-902e-4542-839f-04b73122e840	YM-135	ROCKER ARM	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:12.341339	2025-07-30 15:23:12.341343
94a7fa74-e408-40ea-82a2-769f1b0de8f1	005fa2e0-902e-4542-839f-04b73122e840	YM-136	ROD	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:12.399478	2025-07-30 15:23:12.399482
9bf00e10-554e-4f57-8353-a863c6056e87	005fa2e0-902e-4542-839f-04b73122e840	YM-137	ROLLER	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:12.457678	2025-07-30 15:23:12.457682
b0725afc-91fb-4d54-90dd-bbf171c08257	005fa2e0-902e-4542-839f-04b73122e840	YM-138	ROPE	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:12.516096	2025-07-30 15:23:12.516101
e26def66-81d2-4b03-9a50-3befdfbd154a	005fa2e0-902e-4542-839f-04b73122e840	YM-139	ROTOR	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:12.574662	2025-07-30 15:23:12.574666
89e860d0-8bf6-4b70-9c04-8e9edfbdf20a	005fa2e0-902e-4542-839f-04b73122e840	YM-140	RUBBER	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:12.63522	2025-07-30 15:23:12.635225
18a8a682-73d1-4917-a353-044c42ba63a5	005fa2e0-902e-4542-839f-04b73122e840	YM-141	SCREW	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:12.695357	2025-07-30 15:23:12.695362
7286e7e7-befc-4d4f-bf70-7ad839abe1f4	005fa2e0-902e-4542-839f-04b73122e840	YM-142	SEAL	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:12.753491	2025-07-30 15:23:12.753496
ea5a4bfb-d67f-4888-b45c-ec586dc636d7	005fa2e0-902e-4542-839f-04b73122e840	YM-143	SEAT	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:12.811764	2025-07-30 15:23:12.811769
0ead66dc-a9c9-4204-a720-872bef5d238d	005fa2e0-902e-4542-839f-04b73122e840	YM-144	SHAFT	Transmission & Brakes	25	5	Yang Motors Parts Division	2025-07-30 15:23:12.869983	2025-07-30 15:23:12.869986
0bf3bea4-ae65-4423-b3f6-66708ae4140c	005fa2e0-902e-4542-839f-04b73122e840	YM-145	SHELL	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:12.928308	2025-07-30 15:23:12.928313
aab714b4-2c76-4b2a-849c-542d1e540f3d	005fa2e0-902e-4542-839f-04b73122e840	YM-146	SHIELD	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:12.986613	2025-07-30 15:23:12.986618
cbb7d574-6a0c-4bfc-bfb0-6a470bd299e4	005fa2e0-902e-4542-839f-04b73122e840	YM-147	SHOE	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:13.045515	2025-07-30 15:23:13.045519
8a9a0286-7cf0-4d71-a4b3-f1e61d9baf0a	005fa2e0-902e-4542-839f-04b73122e840	YM-148	SHOULDER STRAP	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:13.103945	2025-07-30 15:23:13.103949
878a1e40-5de1-4c72-9bcb-bc07f16a2cb0	005fa2e0-902e-4542-839f-04b73122e840	YM-149	SHROUD	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:13.16245	2025-07-30 15:23:13.162454
02b2d0b7-172f-43d9-b6c5-686fdf9cc662	005fa2e0-902e-4542-839f-04b73122e840	YM-150	SIDE COVER	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:13.221047	2025-07-30 15:23:13.221051
3b690b22-d3d7-42c2-ad23-1f37b43a7981	005fa2e0-902e-4542-839f-04b73122e840	YM-151	SILENCER	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:13.279585	2025-07-30 15:23:13.27959
91a43c1a-89af-4412-870e-1e8317e36823	005fa2e0-902e-4542-839f-04b73122e840	YM-152	SNAP RING	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:13.337979	2025-07-30 15:23:13.337983
822d2900-8d61-4af5-b9bd-ed0480164259	005fa2e0-902e-4542-839f-04b73122e840	YM-153	SPACER	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:13.396368	2025-07-30 15:23:13.396373
855466c5-d2d3-4962-841e-851d871dcd17	005fa2e0-902e-4542-839f-04b73122e840	YM-154	SPARK PLUG	General Parts	50	5	Yang Motors Parts Division	2025-07-30 15:23:13.455043	2025-07-30 15:23:13.455049
8e124ed4-c929-43b4-b966-6623ade551e9	005fa2e0-902e-4542-839f-04b73122e840	YM-155	SPEAKER	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:13.513561	2025-07-30 15:23:13.513566
9770866a-020f-451d-9965-40fac71c39e6	005fa2e0-902e-4542-839f-04b73122e840	YM-156	SPRING	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:13.571807	2025-07-30 15:23:13.571813
b47680b6-90e3-4e06-84a4-5fd7d62054a3	005fa2e0-902e-4542-839f-04b73122e840	YM-157	STARTER	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:13.631621	2025-07-30 15:23:13.631626
e149a52d-b1bf-4be6-bc24-3304085615ca	005fa2e0-902e-4542-839f-04b73122e840	YM-158	STARTER CUP	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:13.690739	2025-07-30 15:23:13.690743
f4d60a47-b08d-41eb-b1a7-28b548e6884f	005fa2e0-902e-4542-839f-04b73122e840	YM-159	STARTER PULLEY	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:13.749102	2025-07-30 15:23:13.749108
b7c29c1c-364d-4fa7-a575-f110faa64001	005fa2e0-902e-4542-839f-04b73122e840	YM-160	STARTER RECOIL	Filters & Fluids	25	5	Yang Motors Parts Division	2025-07-30 15:23:13.807347	2025-07-30 15:23:13.807351
bf47b653-845c-4998-abe4-baaedb381475	005fa2e0-902e-4542-839f-04b73122e840	YM-161	STEERING	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:13.865736	2025-07-30 15:23:13.865741
75e2151f-3c6b-49c1-9113-94c759e41f4e	005fa2e0-902e-4542-839f-04b73122e840	YM-162	STRAP	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:13.931858	2025-07-30 15:23:13.931863
3e4f6842-795f-460b-a213-42b985b0795a	005fa2e0-902e-4542-839f-04b73122e840	YM-163	STUD	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:13.990727	2025-07-30 15:23:13.990732
85b0fde2-daab-42f2-af10-591eccf09013	005fa2e0-902e-4542-839f-04b73122e840	YM-164	SUMP	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:14.049292	2025-07-30 15:23:14.049297
e4af62ba-d8bb-41fc-8368-ed3a04dfbb8f	005fa2e0-902e-4542-839f-04b73122e840	YM-165	SWITCH	Electrical	25	5	Yang Motors Parts Division	2025-07-30 15:23:14.107771	2025-07-30 15:23:14.107775
dbe8cf59-ddf4-438a-b114-327e0cc601a8	005fa2e0-902e-4542-839f-04b73122e840	YM-166	TANK	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:14.166348	2025-07-30 15:23:14.166352
4e2fff3a-7863-4abe-8bea-cf5cb199aed4	005fa2e0-902e-4542-839f-04b73122e840	YM-167	THROTTLE CABLE	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:14.224947	2025-07-30 15:23:14.224953
3ee13c68-81b4-4419-ac16-fa5e668456e9	005fa2e0-902e-4542-839f-04b73122e840	YM-168	THROTTLE LEVER	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:14.283704	2025-07-30 15:23:14.283708
bea7e6f9-cb67-4c0c-aa09-ff9344bc1491	005fa2e0-902e-4542-839f-04b73122e840	YM-169	TILLER BLADE	Cutting Components	25	5	Yang Motors Parts Division	2025-07-30 15:23:14.342066	2025-07-30 15:23:14.34207
affa5d18-1f8e-40f0-a989-444c061d2005	005fa2e0-902e-4542-839f-04b73122e840	YM-170	TILLER HUB	Cutting Components	25	5	Yang Motors Parts Division	2025-07-30 15:23:14.401313	2025-07-30 15:23:14.401318
f5b2f05f-bc43-4234-995d-7582bd8d3392	005fa2e0-902e-4542-839f-04b73122e840	YM-171	TILLER SHAFT	Transmission & Brakes	25	5	Yang Motors Parts Division	2025-07-30 15:23:14.460024	2025-07-30 15:23:14.460028
51b1587c-5ff3-4afd-bdf7-fd399fac3a47	005fa2e0-902e-4542-839f-04b73122e840	YM-172	TIMING GEAR	Transmission & Brakes	25	5	Yang Motors Parts Division	2025-07-30 15:23:14.518385	2025-07-30 15:23:14.518389
5ed93b6b-7ca2-4866-bc80-6fccd9dd457f	005fa2e0-902e-4542-839f-04b73122e840	YM-173	TOOL KIT	General Parts	10	5	Yang Motors Parts Division	2025-07-30 15:23:14.576612	2025-07-30 15:23:14.576616
91cdb7c2-89aa-4faf-a203-121c2553fd57	005fa2e0-902e-4542-839f-04b73122e840	YM-174	TUBE	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:14.639654	2025-07-30 15:23:14.639659
bf1ab28f-9257-47ff-a933-1002bba82028	005fa2e0-902e-4542-839f-04b73122e840	YM-175	VALVE	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:14.698767	2025-07-30 15:23:14.698773
1b6ac903-281c-4ce3-8db2-6b45135ee19c	005fa2e0-902e-4542-839f-04b73122e840	YM-176	VALVE KIT	General Parts	10	5	Yang Motors Parts Division	2025-07-30 15:23:14.757157	2025-07-30 15:23:14.757161
7b0a48f1-17f2-4f79-a8fd-e0b6cbcc062f	005fa2e0-902e-4542-839f-04b73122e840	YM-177	VANE	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:14.815769	2025-07-30 15:23:14.815774
06e91153-b925-4284-8367-7379f5482236	005fa2e0-902e-4542-839f-04b73122e840	YM-178	WASHER	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:14.874824	2025-07-30 15:23:14.874829
6fa6a03a-0ea1-4d14-a9d2-7b21bf0bdb0b	005fa2e0-902e-4542-839f-04b73122e840	YM-179	WHEEL	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:14.933065	2025-07-30 15:23:14.933068
8c5522e8-b899-4586-91f0-5c5601be46e8	005fa2e0-902e-4542-839f-04b73122e840	YM-180	WHEEL COVER	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:14.991373	2025-07-30 15:23:14.991378
435e5405-5dd2-47a7-89ee-185019d67f21	005fa2e0-902e-4542-839f-04b73122e840	YM-181	WHEEL HUB	General Parts	25	5	Yang Motors Parts Division	2025-07-30 15:23:15.049739	2025-07-30 15:23:15.049743
f3ef24f5-d960-4605-9ecc-79405c905dc1	005fa2e0-902e-4542-839f-04b73122e840	YM-182	WIRE	Electrical	25	5	Yang Motors Parts Division	2025-07-30 15:23:15.108128	2025-07-30 15:23:15.108134
0da4e636-2679-4358-9d83-c2b6721f0982	005fa2e0-902e-4542-839f-04b73122e840	YM-183	WORM GEAR	Transmission & Brakes	25	5	Yang Motors Parts Division	2025-07-30 15:23:15.168156	2025-07-30 15:23:15.16816
\.


--
-- Data for Name: job_cards; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.job_cards (id, tenant_id, service_request_id, issues_reported, estimated_hours, status, created_by, assigned_technician_id, created_at, updated_at, track_number, meter_seal_available, fuel_tank_level, side_doors_hand_over, tool_box_hand_over, video_taken, cutter_bar_section, feeder_box_section, threshing_section, sieve_box_and_augers, grain_tank_and_augers, chassis_section, engine_section, body_parts, other_complaints, meter_reading, service_type, parts_usage) FROM stdin;
1c76fb3c-2b0e-4d89-a095-3a5f30dd776a	005fa2e0-902e-4542-839f-04b73122e840	fdd00fb6-5dc5-470b-920b-6734f820651b	["Engine not starting","Check fuel system"]	4	created	12399c44-5ff2-4aed-8e3e-0a92c148f50c	12399c44-5ff2-4aed-8e3e-0a92c148f50c	2025-07-31 05:57:05.327508	2025-07-31 05:57:05.327508	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	[]
0ea8cf66-edb4-4ddd-bdec-cf00a456f6e0	005fa2e0-902e-4542-839f-04b73122e840	de43563a-f029-45e6-8ed7-ba744bbb9ffe	["Design a pixel perfect responsive multi-tenant SaaS platform frontend for agricultural machinery service management, supporting tenants (dealers), user roles (Admin, Operator, Technician, Manufacturer, Warehouse, Supervisor), inventory and service request workflows, audit trail for spare parts usage, job cards, linked drop-downs for service requests and technicians, and admin dashboards. Exclude part price from usage management, and ensure technician addition via admin/supervisor. Flows must allow supervisor to close tickets only after audit trail completion. Use React.js + Tailwind. Prepare for easy onboarding and white-labeling for each tenant. Include CSV import capability for initial Excel data."]	2	created	aafa4c2c-71f7-45ab-ad6f-4b7544151b11	6VFV5lqrebETiHNzF3MG3	2025-07-31 06:06:21.796035	2025-07-31 06:06:21.796035	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	[]
58e3ccbc-54b2-4af7-99e4-d07d80461804	005fa2e0-902e-4542-839f-04b73122e840	de43563a-f029-45e6-8ed7-ba744bbb9ffe	["test"]	2	created	aafa4c2c-71f7-45ab-ad6f-4b7544151b11	6VFV5lqrebETiHNzF3MG3	2025-07-31 06:50:57.9476	2025-07-31 06:50:57.9476	1234	t	7/10	t	t	t	check			check						\N	\N	[]
0d5b102a-8d7d-4e1e-a99e-0527a9c9dcc6	005fa2e0-902e-4542-839f-04b73122e840	de43563a-f029-45e6-8ed7-ba744bbb9ffe	["Test for submitting the isue."]	2	created	aafa4c2c-71f7-45ab-ad6f-4b7544151b11	6VFV5lqrebETiHNzF3MG3	2025-07-31 07:34:28.412491	2025-07-31 07:34:28.412491	1234	t	7/10	t	t	t	test	test	test	test	test	test	test	\N	some issue with engine	500	\N	[{"partNumber":"YM-017","partName":"BUCKLE","quantity":1,"unitPrice":0},{"partNumber":"YM-012","partName":"BRAKE","quantity":1,"unitPrice":0}]
99d8db8a-b1f6-4e33-a3a3-c6e77679678b	005fa2e0-902e-4542-839f-04b73122e840	fdd00fb6-5dc5-470b-920b-6734f820651b	["Test issue from curl"]	3	created	12399c44-5ff2-4aed-8e3e-0a92c148f50c	0bd402b4-eaee-4898-9136-d069c311ca9a	2025-07-31 06:04:38.368855	2025-07-31 06:04:38.368855	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	[{"partNumber":"YM-014","partName":"BRACKET","quantity":1,"unitPrice":0},{"partNumber":"YM-011","partName":"BLADE SHAFT","quantity":1,"unitPrice":0}]
\.


--
-- Data for Name: media; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.media (id, tenant_id, service_request_id, file_name, file_path, file_type, file_size, uploaded_by, created_at) FROM stdin;
b65cc62f-d0b5-4649-99c5-2eceeed38982	005fa2e0-902e-4542-839f-04b73122e840	687456b9-2cfd-47f1-baa8-24f46717fb84	WhatsApp Image 2025-07-26 at 8.38.35 AM.jpeg	/home/runner/workspace/uploads/chassisPhoto-1753936549841-698083323.jpg	image/jpeg	109668	\N	2025-07-31 04:35:49.919465
2e3cc98c-6d55-45b6-80ee-1e83f4523324	005fa2e0-902e-4542-839f-04b73122e840	687456b9-2cfd-47f1-baa8-24f46717fb84	WhatsApp Video 2025-07-30 at 5.12.37 PM.mp4	/home/runner/workspace/uploads/problemPhoto0-1753936549949-739112267.mp4	video/mp4	1517884	\N	2025-07-31 04:35:49.993704
6c4e019a-d2aa-4b47-bd33-3132098a63ba	005fa2e0-902e-4542-839f-04b73122e840	de43563a-f029-45e6-8ed7-ba744bbb9ffe	WhatsApp Image 2025-07-26 at 8.38.35 AM.jpeg	/home/runner/workspace/uploads/chassisPhoto-1753941210878-478238892.jpg	image/jpeg	109668	\N	2025-07-31 05:53:30.969482
c03e0bd4-9a96-4895-afff-d768e23a3405	005fa2e0-902e-4542-839f-04b73122e840	de43563a-f029-45e6-8ed7-ba744bbb9ffe	WhatsApp Video 2025-07-30 at 5.12.37 PM.mp4	/home/runner/workspace/uploads/problemPhoto0-1753941210999-898845064.mp4	video/mp4	1517884	\N	2025-07-31 05:53:31.043267
\.


--
-- Data for Name: service_requests; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.service_requests (id, tenant_id, ticket_number, customer_id, vehicle_id, type, status, priority, description, current_location, assigned_technician_id, completed_at, created_at, updated_at, customer_name, chassis_number, alternate_phone, warranty_status, customer_phone, kms_driven, meter_reading, service_type, maintenance_type) FROM stdin;
b4d6b0c2-4035-4e6b-b7e3-20a74bc0f95f	005fa2e0-902e-4542-839f-04b73122e840	:451	93c7e9ff-40c2-45c6-bf1d-d36bc12c86d6	6553ef0d-bb45-4a7e-a6ce-971ff4682630	warranty_claim	pending	high	Warranty parts replacement service	Customer Location	\N	2024-09-24 00:00:00	2024-09-24 00:00:00	2024-09-24 00:00:00	ADAPA RAMESH	WDH2303360211	\N	under_warranty	\N	785	\N	\N	\N
b8883ffb-51fe-45ad-b047-5f38e13cf856	005fa2e0-902e-4542-839f-04b73122e840	471	93c7e9ff-40c2-45c6-bf1d-d36bc12c86d6	6553ef0d-bb45-4a7e-a6ce-971ff4682630	warranty_claim	pending	high	Warranty parts replacement service	Customer Location	\N	2024-10-07 00:00:00	2024-10-07 00:00:00	2024-10-07 00:00:00	ADAPA RAMESH	WDH2303360211	\N	under_warranty	\N	0	\N	\N	\N
598f1b65-610f-4c00-b8df-95d6afc944b8	005fa2e0-902e-4542-839f-04b73122e840	423	4869b7a5-de1c-4307-9849-b170624e1579	35e2d8b3-9227-4ca1-9049-e65a11344736	warranty_claim	pending	high	Warranty parts replacement service	Customer Location	\N	2024-06-17 00:00:00	2024-06-17 00:00:00	2024-06-17 00:00:00	AINALA MUNESWARAO	WDH2302460010	\N	under_warranty	\N	608	\N	\N	\N
04912b08-8dd2-43b2-8be5-3fb0d136ee5e	005fa2e0-902e-4542-839f-04b73122e840	533	c84e17f7-ba21-45ad-a213-d0305665f559	d528bfa8-87a5-42ae-82f5-d5e73dd362f7	warranty_claim	pending	high	Warranty parts replacement service	Customer Location	\N	2024-11-02 00:00:00	2024-11-02 00:00:00	2024-11-02 00:00:00	ANAMREDDY VENKAT	WDH2403360088	\N	under_warranty	\N	151	\N	\N	\N
c6c90426-4444-4089-bc49-a4b64ff88276	005fa2e0-902e-4542-839f-04b73122e840	625	c705d2aa-bbbc-4f46-b5b2-3f58ee8580fb	d528bfa8-87a5-42ae-82f5-d5e73dd362f7	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-19 00:00:00	2024-11-19 00:00:00	2024-11-19 00:00:00	ANAMREDY VENKAT	WDH2403360088	\N	under_warranty	\N	151	\N	\N	\N
fba31c0c-d43d-4cf3-b245-87283739ddd3	005fa2e0-902e-4542-839f-04b73122e840	658	b1ecc356-d00f-44b0-81d7-f4d488cc5a25	b0b35799-a543-4a8c-aa52-155bd30769aa	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-27 00:00:00	2024-11-27 00:00:00	2024-11-27 00:00:00	ANDRU SRI HARI	WDH2401360061	\N	under_warranty	\N	716	\N	\N	\N
2c253236-2451-4670-a307-496043fa8255	005fa2e0-902e-4542-839f-04b73122e840	643	373a8716-2647-4fdd-94fe-1b56d5c55853	d528bfa8-87a5-42ae-82f5-d5e73dd362f7	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-22 00:00:00	2024-11-22 00:00:00	2024-11-22 00:00:00	ANNAM REDDY VENKAT	WDH2403360088	\N	under_warranty	\N	151	\N	\N	\N
a0204946-3319-4b46-ad28-9109f96dab4f	005fa2e0-902e-4542-839f-04b73122e840	652	373a8716-2647-4fdd-94fe-1b56d5c55853	d528bfa8-87a5-42ae-82f5-d5e73dd362f7	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-26 00:00:00	2024-11-26 00:00:00	2024-11-26 00:00:00	ANNAM REDDY VENKAT	WDH2403360088	\N	under_warranty	\N	193	\N	\N	\N
74acad4f-9a67-425f-9489-40db9556155f	005fa2e0-902e-4542-839f-04b73122e840	469	c277bb4b-44f4-4725-b65a-cc6823265432	35e2d8b3-9227-4ca1-9049-e65a11344736	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-07 00:00:00	2024-10-07 00:00:00	2024-10-07 00:00:00	AYINALA MUNESWARRAO	WDH2302460010	\N	under_warranty	\N	705	\N	\N	\N
55d73fb9-2e14-49ac-b62d-96aafc9d0d2a	005fa2e0-902e-4542-839f-04b73122e840	444	23e0ba01-b7bf-4ab6-bac4-fdb5e2cf08b3	35e2d8b3-9227-4ca1-9049-e65a11344736	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-09-16 00:00:00	2024-09-16 00:00:00	2024-09-16 00:00:00	AYINALA.MUNESWARRAO	WDH2302460010	\N	under_warranty	\N	608	\N	\N	\N
fb8aefbd-ee18-4cb0-afbd-a5980b7b3609	005fa2e0-902e-4542-839f-04b73122e840	641	a1d4a7d7-321e-415b-b85b-4b3065d0cc7e	fe86daa6-5047-479b-a32e-0e5f0a456771	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-22 00:00:00	2024-11-22 00:00:00	2024-11-22 00:00:00	AYINAM PADMA	WDH24027602235	\N	under_warranty	\N	410	\N	\N	\N
ce68980e-075c-4d22-9c07-ba18b252928e	005fa2e0-902e-4542-839f-04b73122e840	680	a1d4a7d7-321e-415b-b85b-4b3065d0cc7e	78501e09-4cb3-4d13-8fe7-6766aee12f10	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-12-02 00:00:00	2024-12-02 00:00:00	2024-12-02 00:00:00	AYINAM PADMA	WDH2402760235	\N	under_warranty	\N	445	\N	\N	\N
e49cc848-a0a4-40af-9bba-17e3a9801f90	005fa2e0-902e-4542-839f-04b73122e840	684	5fbb6866-4f96-4c1a-8664-67bb43c5d58f	dbc0776a-d454-43fc-ac13-ca5303ef3d8b	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-12-02 00:00:00	2024-12-02 00:00:00	2024-12-02 00:00:00	BANDARU RAMA SRINU	WDH2404560236	\N	under_warranty	\N	442	\N	\N	\N
f89a1b32-f5cb-44c9-8c44-7b27cf324fea	005fa2e0-902e-4542-839f-04b73122e840	460	50be6e5e-066b-47a4-b6d6-31b6f7765e56	b1f41325-f65d-42f1-b31d-d3bfbd4e2a19	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-01 00:00:00	2024-10-01 00:00:00	2024-10-01 00:00:00	BANDELA ESHWARRAO	WDH2404560279	\N	under_warranty	\N	0	\N	\N	\N
c8ef02f9-40e2-4b6e-82ec-a9daf4966830	005fa2e0-902e-4542-839f-04b73122e840	609	50be6e5e-066b-47a4-b6d6-31b6f7765e56	b1f41325-f65d-42f1-b31d-d3bfbd4e2a19	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-16 00:00:00	2024-11-16 00:00:00	2024-11-16 00:00:00	BANDELA ESHWARRAO	WDH2404560279	\N	under_warranty	\N	281	\N	\N	\N
2c048b28-6d6c-4b4c-864e-ea52ec1eddfe	005fa2e0-902e-4542-839f-04b73122e840	636	c6c86517-e109-44ba-ab86-ee3a174bb740	0ce3da98-5cbe-4845-9ecc-fb6d6faf449f	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-21 00:00:00	2024-11-21 00:00:00	2024-11-21 00:00:00	BODAPATI SRINIVAS RAO	WDH24033602	\N	under_warranty	\N	334	\N	\N	\N
2fe312ce-aa61-4740-a153-e9c99803bffa	005fa2e0-902e-4542-839f-04b73122e840	447	7f6f2419-5862-4330-81fd-d07409e93b17	e6e36dc1-695f-4eec-ba31-d2363cf1df53	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-09-18 00:00:00	2024-09-18 00:00:00	2024-09-18 00:00:00	Bodapudi Sravani 	WDH2200360405	\N	under_warranty	\N	979	\N	\N	\N
1e9f9a1b-13f2-40cf-8388-388d0d6986f3	005fa2e0-902e-4542-839f-04b73122e840	449	57d2a339-9ebf-4152-a220-f54b595b67da	ad317a14-2c0d-40b6-b14a-9b502ed658ac	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-09-23 00:00:00	2024-09-23 00:00:00	2024-09-23 00:00:00	BOKKA ADIYYA	WDH2303360298	\N	under_warranty	\N	786	\N	\N	\N
95010953-bf29-40ed-8df2-bfdf270577d6	005fa2e0-902e-4542-839f-04b73122e840	486	2eb1b0f3-586d-4690-8181-a261f153222f	c76e8e93-a84b-49a7-8d91-8799e3fe32e5	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-14 00:00:00	2024-10-14 00:00:00	2024-10-14 00:00:00	BOTTA SATYANARAYANA	WDH2404560191	\N	under_warranty	\N	52	\N	\N	\N
19da6daa-65f1-49d5-a5f5-488ce6ac2038	005fa2e0-902e-4542-839f-04b73122e840	485	2eb1b0f3-586d-4690-8181-a261f153222f	4828776e-489a-4a4b-860e-ee8ed48a57f3	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-14 00:00:00	2024-10-14 00:00:00	2024-10-14 00:00:00	BOTTA SATYANARAYANA	WDH2404560252	\N	under_warranty	\N	53	\N	\N	\N
f7622729-537d-4206-8beb-f5d7c9f7efe1	005fa2e0-902e-4542-839f-04b73122e840	527	da975ce7-b663-46d3-8c93-0bcaaec6a103	6e9d5f88-1b32-4e1e-a473-ca75a2f19f42	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-01 00:00:00	2024-11-01 00:00:00	2024-11-01 00:00:00	BOTTA SURESH	WDH2403360107	\N	under_warranty	\N	138	\N	\N	\N
63ac3e20-4a5c-44b5-8581-23ed4a5ce478	005fa2e0-902e-4542-839f-04b73122e840	543	da975ce7-b663-46d3-8c93-0bcaaec6a103	6e9d5f88-1b32-4e1e-a473-ca75a2f19f42	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-03 00:00:00	2024-11-03 00:00:00	2024-11-03 00:00:00	BOTTA SURESH	WDH2403360107	\N	under_warranty	\N	138	\N	\N	\N
58eb4e5a-4947-478f-a31c-857925850160	005fa2e0-902e-4542-839f-04b73122e840	621	da975ce7-b663-46d3-8c93-0bcaaec6a103	6e9d5f88-1b32-4e1e-a473-ca75a2f19f42	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-19 00:00:00	2024-11-19 00:00:00	2024-11-19 00:00:00	BOTTA SURESH	WDH2403360107	\N	under_warranty	\N	281	\N	\N	\N
30d567b6-ce6f-47e2-961e-00c66d0683c8	005fa2e0-902e-4542-839f-04b73122e840	512	d7d6a07f-ad5d-4a85-8a6a-7f509fa33126	5431cc6e-7a05-47a3-b24d-1a5b4a7a1c3b	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-26 00:00:00	2024-10-26 00:00:00	2024-10-26 00:00:00	BUDALA VENKATA RAMESH	WDH2303360310	\N	under_warranty	\N	669	\N	\N	\N
510d0013-35d9-448a-a5c1-29fd37d48334	005fa2e0-902e-4542-839f-04b73122e840	532	5214722e-ffe4-4e0f-9b4d-1d2b1f3c89b8	e9610ac3-c91b-45ab-8ab0-c7eef979657c	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-02 00:00:00	2024-11-02 00:00:00	2024-11-02 00:00:00	C H MOHANRAO	WDH2404560160	\N	under_warranty	\N	75	\N	\N	\N
0063e83b-64f0-47e7-8abc-7df92eedf098	005fa2e0-902e-4542-839f-04b73122e840	551	80d5acc3-9012-4220-8443-97ab8bd6f917	e9610ac3-c91b-45ab-8ab0-c7eef979657c	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-05 00:00:00	2024-11-05 00:00:00	2024-11-05 00:00:00	CH MOHAN RAO	WDH2404560160	\N	under_warranty	\N	76	\N	\N	\N
e38fecf2-8a19-4429-bd6c-fad38ec9176c	005fa2e0-902e-4542-839f-04b73122e840	448	22f8c253-6f8d-4b85-be74-55d9aeadba15	76d3f8ea-fd3c-4f3d-b0f4-97fa7b9e3870	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-09-19 00:00:00	2024-09-19 00:00:00	2024-09-19 00:00:00	CHEBROLU RAJESH	WDH2303360032	\N	under_warranty	\N	734	\N	\N	\N
8c339db7-ece6-40b0-b8bc-f78b6a83e6e6	005fa2e0-902e-4542-839f-04b73122e840	462	22f8c253-6f8d-4b85-be74-55d9aeadba15	76d3f8ea-fd3c-4f3d-b0f4-97fa7b9e3870	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-02 00:00:00	2024-10-02 00:00:00	2024-10-02 00:00:00	CHEBROLU RAJESH	WDH2303360032	\N	under_warranty	\N	735	\N	\N	\N
8912b18b-7d14-49b6-9a94-ee655d09a1cb	005fa2e0-902e-4542-839f-04b73122e840	480	22f8c253-6f8d-4b85-be74-55d9aeadba15	76d3f8ea-fd3c-4f3d-b0f4-97fa7b9e3870	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-11 00:00:00	2024-10-11 00:00:00	2024-10-11 00:00:00	CHEBROLU RAJESH	WDH2303360032	\N	under_warranty	\N	735	\N	\N	\N
80daf1ce-8643-40ae-937c-b0a9f08f8861	005fa2e0-902e-4542-839f-04b73122e840	589	22f8c253-6f8d-4b85-be74-55d9aeadba15	76d3f8ea-fd3c-4f3d-b0f4-97fa7b9e3870	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-11 00:00:00	2024-11-11 00:00:00	2024-11-11 00:00:00	CHEBROLU RAJESH	WDH2303360032	\N	under_warranty	\N	775	\N	\N	\N
5aba6cd0-61d7-4bc3-90c8-dd251b8a27e9	005fa2e0-902e-4542-839f-04b73122e840	657	22f8c253-6f8d-4b85-be74-55d9aeadba15	76d3f8ea-fd3c-4f3d-b0f4-97fa7b9e3870	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-27 00:00:00	2024-11-27 00:00:00	2024-11-27 00:00:00	CHEBROLU RAJESH	WDH2303360032	\N	under_warranty	\N	775	\N	\N	\N
a5972f82-ac4f-4bb1-afab-ebbae821701a	005fa2e0-902e-4542-839f-04b73122e840	631	f24e51b6-c2b6-41d5-add4-81f09bd908e7	e9610ac3-c91b-45ab-8ab0-c7eef979657c	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-20 00:00:00	2024-11-20 00:00:00	2024-11-20 00:00:00	CHINTA MOHAN RAO	WDH2404560160	\N	under_warranty	\N	153	\N	\N	\N
6befe269-1dff-4732-a7ef-bf24c7fe7636	005fa2e0-902e-4542-839f-04b73122e840	489	11345c6d-b38a-433d-a6c9-d21eb6a4d698	d166384e-799a-419e-bffe-360cb4205b6c	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-16 00:00:00	2024-10-16 00:00:00	2024-10-16 00:00:00	DANAKONDA DEVI	WDH230336010	\N	under_warranty	\N	655	\N	\N	\N
42b32be8-5e91-4ded-b62b-ab61c046bd68	005fa2e0-902e-4542-839f-04b73122e840	553	11345c6d-b38a-433d-a6c9-d21eb6a4d698	d166384e-799a-419e-bffe-360cb4205b6c	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-05 00:00:00	2024-11-05 00:00:00	2024-11-05 00:00:00	DANAKONDA DEVI	WDH230336010	\N	under_warranty	\N	703	\N	\N	\N
bdda58f8-f8fe-4e6d-a6f4-a3022be5ae0b	005fa2e0-902e-4542-839f-04b73122e840	473	6b94afb5-a149-410d-ba34-28b82aed54a7	b5982e60-9887-469f-a1f7-9873c3810ebc	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-08 00:00:00	2024-10-08 00:00:00	2024-10-08 00:00:00	DASAM VENKAT KUMAR	WDH2303360208	\N	under_warranty	\N	655	\N	\N	\N
ac95109a-c9c0-4cfd-950f-99620b7967d8	005fa2e0-902e-4542-839f-04b73122e840	544	6b94afb5-a149-410d-ba34-28b82aed54a7	b5982e60-9887-469f-a1f7-9873c3810ebc	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-03 00:00:00	2024-11-03 00:00:00	2024-11-03 00:00:00	DASAM VENKAT KUMAR	WDH2303360208	\N	under_warranty	\N	683	\N	\N	\N
d47a62e9-d060-4744-bd04-4b83e7e6c101	005fa2e0-902e-4542-839f-04b73122e840	554	6b94afb5-a149-410d-ba34-28b82aed54a7	b5982e60-9887-469f-a1f7-9873c3810ebc	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-05 00:00:00	2024-11-05 00:00:00	2024-11-05 00:00:00	DASAM VENKAT KUMAR	WDH2303360208	\N	under_warranty	\N	683	\N	\N	\N
3f02dc2a-e0bf-49df-af70-b1db9effdf3e	005fa2e0-902e-4542-839f-04b73122e840	574	6b94afb5-a149-410d-ba34-28b82aed54a7	b5982e60-9887-469f-a1f7-9873c3810ebc	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-09 00:00:00	2024-11-09 00:00:00	2024-11-09 00:00:00	DASAM VENKAT KUMAR	WDH2303360208	\N	under_warranty	\N	690	\N	\N	\N
759bcbee-46c8-4a4d-bc14-6e614a4a3e13	005fa2e0-902e-4542-839f-04b73122e840	595	6b94afb5-a149-410d-ba34-28b82aed54a7	b5982e60-9887-469f-a1f7-9873c3810ebc	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-13 00:00:00	2024-11-13 00:00:00	2024-11-13 00:00:00	DASAM VENKAT KUMAR	WDH2303360208	\N	under_warranty	\N	737	\N	\N	\N
45ea8295-b025-42af-a135-1882d2978f1c	005fa2e0-902e-4542-839f-04b73122e840	464	ef7c889f-804d-470e-b7bc-a530cffabb75	10bf0e31-e64e-4731-a4b9-061c072b4682	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-04 00:00:00	2024-10-04 00:00:00	2024-10-04 00:00:00	DASARI VENKATA RAMESH	WDH2303360145	\N	under_warranty	\N	705	\N	\N	\N
43ade0ae-3bdc-414a-9a01-915e180d29c6	005fa2e0-902e-4542-839f-04b73122e840	516	ef7c889f-804d-470e-b7bc-a530cffabb75	10bf0e31-e64e-4731-a4b9-061c072b4682	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-28 00:00:00	2024-10-28 00:00:00	2024-10-28 00:00:00	DASARI VENKATA RAMESH	WDH2303360145	\N	under_warranty	\N	726	\N	\N	\N
d2d581cb-e040-468f-aa64-f26a0fc9fd0e	005fa2e0-902e-4542-839f-04b73122e840	521	ef7c889f-804d-470e-b7bc-a530cffabb75	10bf0e31-e64e-4731-a4b9-061c072b4682	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-30 00:00:00	2024-10-30 00:00:00	2024-10-30 00:00:00	DASARI VENKATA RAMESH	WDH2303360145	\N	under_warranty	\N	727	\N	\N	\N
c450a869-a5fb-4788-8e28-d56dd21cceed	005fa2e0-902e-4542-839f-04b73122e840	599	764505f4-5571-4986-b67b-ced869f00ddf	4ecfb115-7083-445f-bc13-762dd154ade4	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-15 00:00:00	2024-11-15 00:00:00	2024-11-15 00:00:00	DEEPA	WDH2305260224	\N	under_warranty	\N	639	\N	\N	\N
e930ffde-ece7-42a0-a3e9-7be40758be5d	005fa2e0-902e-4542-839f-04b73122e840	642	8760f88d-a495-4b8f-9143-664a89aa1a62	96e7b68c-a51b-4fc9-83f1-ec222cc726bc	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-22 00:00:00	2024-11-22 00:00:00	2024-11-22 00:00:00	DILEEP KUMAR	WDH2403360774	\N	under_warranty	\N	220	\N	\N	\N
a2945df7-ff63-4e92-946e-9f08930f4fa5	005fa2e0-902e-4542-839f-04b73122e840	679	ef3d277d-33d4-42fe-a443-f731de9da034	fb019337-a280-43d1-a239-77f4de883fed	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-12-02 00:00:00	2024-12-02 00:00:00	2024-12-02 00:00:00	DOLLA RATHNAM RAJU	WDH2406360182	\N	under_warranty	\N	139	\N	\N	\N
836e3834-d6ba-4447-a2c7-76995b1a252e	005fa2e0-902e-4542-839f-04b73122e840	650	7234d90a-0cd6-4d7f-8ecb-317735a8f27b	d9386655-f042-4757-8b33-dba3651d86a8	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-25 00:00:00	2024-11-25 00:00:00	2024-11-25 00:00:00	EERI SURENDHRA	WDH2303360700	\N	under_warranty	\N	735	\N	\N	\N
b772298a-1c1d-41fb-9933-0dfa72e2aec7	005fa2e0-902e-4542-839f-04b73122e840	500	7234d90a-0cd6-4d7f-8ecb-317735a8f27b	bbdd56e1-bd99-4993-85d0-eb73fee73e16	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-09-21 00:00:00	2024-09-21 00:00:00	2024-09-21 00:00:00	EERI SURENDHRA	WDH2306630700	\N	under_warranty	\N	678	\N	\N	\N
af7c78ee-f5a7-486c-af53-fd8326cc27b4	005fa2e0-902e-4542-839f-04b73122e840	479	1324f693-98a6-4a92-acb0-0e65f1f8c7d4	d9386655-f042-4757-8b33-dba3651d86a8	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-10 00:00:00	2024-10-10 00:00:00	2024-10-10 00:00:00	EERI SURRENDRA	WDH2303360700	\N	under_warranty	\N	732	\N	\N	\N
46769f74-c3f6-44fa-901d-ea95972b887f	005fa2e0-902e-4542-839f-04b73122e840	674	9e34c9c4-fcec-4cc8-b5a3-a67091d25a67	e5248f34-60f1-42e1-9715-308ea427b8ed	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-30 00:00:00	2024-11-30 00:00:00	2024-11-30 00:00:00	EGALA RAGHU KUMAR	WDH2404560223	\N	under_warranty	\N	259	\N	\N	\N
b8892416-c5ce-4f8c-ba09-b45364163bc6	005fa2e0-902e-4542-839f-04b73122e840	431	320203ac-97e8-4775-9d70-1f34d1d5f7a5	ee4c8157-8641-4321-9872-30b2570ff10a	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-08-07 00:00:00	2024-08-07 00:00:00	2024-08-07 00:00:00	GANGULA VIGNESWAR RAO	WDH2401360486	\N	under_warranty	\N	487	\N	\N	\N
f7b4c8d8-1922-415b-9b01-9cdcaba030a9	005fa2e0-902e-4542-839f-04b73122e840	523	320203ac-97e8-4775-9d70-1f34d1d5f7a5	ee4c8157-8641-4321-9872-30b2570ff10a	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-30 00:00:00	2024-10-30 00:00:00	2024-10-30 00:00:00	GANGULA VIGNESWAR RAO	WDH2401360486	\N	under_warranty	\N	560	\N	\N	\N
f4b6e0a8-8bfc-4c8d-9344-bdb20afdff28	005fa2e0-902e-4542-839f-04b73122e840	678	320203ac-97e8-4775-9d70-1f34d1d5f7a5	ee4c8157-8641-4321-9872-30b2570ff10a	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-12-02 00:00:00	2024-12-02 00:00:00	2024-12-02 00:00:00	GANGULA VIGNESWAR RAO	WDH2401360486	\N	under_warranty	\N	611	\N	\N	\N
7007ef17-834b-40ec-9cc2-ad8dc6202e23	005fa2e0-902e-4542-839f-04b73122e840	497	6ea8a2de-bb95-4548-a507-34ff87f76f07	ee4c8157-8641-4321-9872-30b2570ff10a	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-20 00:00:00	2024-10-20 00:00:00	2024-10-20 00:00:00	GANGULA VIGNESWARRAO	WDH2401360486	\N	under_warranty	\N	516	\N	\N	\N
1951789d-e9ba-4309-ae06-c4f77bd1b619	005fa2e0-902e-4542-839f-04b73122e840	546	6ea8a2de-bb95-4548-a507-34ff87f76f07	ee4c8157-8641-4321-9872-30b2570ff10a	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-04 00:00:00	2024-11-04 00:00:00	2024-11-04 00:00:00	GANGULA VIGNESWARRAO	WDH2401360486	\N	under_warranty	\N	589	\N	\N	\N
4e5b991d-9530-49bb-bafe-525077775142	005fa2e0-902e-4542-839f-04b73122e840	578	6ea8a2de-bb95-4548-a507-34ff87f76f07	ee4c8157-8641-4321-9872-30b2570ff10a	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-09 00:00:00	2024-11-09 00:00:00	2024-11-09 00:00:00	GANGULA VIGNESWARRAO	WDH2401360486	\N	under_warranty	\N	589	\N	\N	\N
0a26312c-572e-4000-bda5-b2f3e90aef9a	005fa2e0-902e-4542-839f-04b73122e840	426	5b296ca1-76f4-4600-9bbb-a534525dede3	3254f4eb-8a8b-44af-840a-4ff6fc272be7	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-06-28 00:00:00	2024-06-28 00:00:00	2024-06-28 00:00:00	GANJA BHAVANI	WDH2303360639	\N	under_warranty	\N	601	\N	\N	\N
b23a76d3-3211-408f-8778-998b12b2fcb1	005fa2e0-902e-4542-839f-04b73122e840	427	5b296ca1-76f4-4600-9bbb-a534525dede3	3254f4eb-8a8b-44af-840a-4ff6fc272be7	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-06-29 00:00:00	2024-06-29 00:00:00	2024-06-29 00:00:00	GANJA BHAVANI	WDH2303360639	\N	under_warranty	\N	601	\N	\N	\N
33f1eb7b-0371-4c4f-a10d-ef472ba2feb8	005fa2e0-902e-4542-839f-04b73122e840	:454	5b296ca1-76f4-4600-9bbb-a534525dede3	3254f4eb-8a8b-44af-840a-4ff6fc272be7	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-09-27 00:00:00	2024-09-27 00:00:00	2024-09-27 00:00:00	GANJA BHAVANI	WDH2303360639	\N	under_warranty	\N	651	\N	\N	\N
778729d2-b81d-46a5-8f10-c290599d5525	005fa2e0-902e-4542-839f-04b73122e840	606	5b296ca1-76f4-4600-9bbb-a534525dede3	3254f4eb-8a8b-44af-840a-4ff6fc272be7	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-16 00:00:00	2024-11-16 00:00:00	2024-11-16 00:00:00	GANJA BHAVANI	WDH2303360639	\N	under_warranty	\N	655	\N	\N	\N
e4b2e684-ce9a-4d7a-bbd7-4149198491b1	005fa2e0-902e-4542-839f-04b73122e840	644	9aaf9ecc-0ea8-4078-ae1b-1499b1db1c35	06868992-f6e9-4ce4-8087-a4404402b02e	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-22 00:00:00	2024-11-22 00:00:00	2024-11-22 00:00:00	GK CHAKRAVARTHY	WDH2405560065	\N	under_warranty	\N	207	\N	\N	\N
49d833ca-6bc7-45ed-84c0-1c7a2d547b2e	005fa2e0-902e-4542-839f-04b73122e840	594	59d41c1b-a869-430b-9d70-986a969be08e	877ac245-61ac-4ff8-bab7-1d34eb845b4c	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-13 00:00:00	2024-11-13 00:00:00	2024-11-13 00:00:00	GOGGI VINOD	WDH2404560106	\N	under_warranty	\N	174	\N	\N	\N
788d7066-94ff-4a6b-89d9-bae45d05810b	005fa2e0-902e-4542-839f-04b73122e840	628	59d41c1b-a869-430b-9d70-986a969be08e	f9ba277a-ead6-4af4-b1b8-8f36ec628671	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-20 00:00:00	2024-11-20 00:00:00	2024-11-20 00:00:00	GOGGI VINOD	WDH240560106	\N	under_warranty	\N	254	\N	\N	\N
192be8c8-f26c-4bea-818e-a1abed8c3299	005fa2e0-902e-4542-839f-04b73122e840	646	863dcb80-2159-4ba0-9a50-7ac96ad1ba07	877ac245-61ac-4ff8-bab7-1d34eb845b4c	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-22 00:00:00	2024-11-22 00:00:00	2024-11-22 00:00:00	GOGGI VINODH KUMAR	WDH2404560106	\N	under_warranty	\N	254	\N	\N	\N
ac692ebb-2b1d-4c79-adb7-7f7360a86ed5	005fa2e0-902e-4542-839f-04b73122e840	605	26f5a537-7c40-4fcc-9e63-c3c7b7cf9094	96e7b68c-a51b-4fc9-83f1-ec222cc726bc	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-15 00:00:00	2024-11-15 00:00:00	2024-11-15 00:00:00	GOPI KRISHNA	WDH2403360774	\N	under_warranty	\N	157	\N	\N	\N
85d6836c-47bb-4761-a26f-ef222dd86587	005fa2e0-902e-4542-839f-04b73122e840	676	9ca6b013-2621-43aa-96bc-2c1cedd27783	8a867505-58e4-4ebc-aa44-d3dca92a1772	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-12-01 00:00:00	2024-12-01 00:00:00	2024-12-01 00:00:00	HANUMANTH RAO VADLAMUDI	WDH2401360499	\N	under_warranty	\N	797	\N	\N	\N
c138ed40-ec3c-4020-b903-f3d1f6cb9dab	005fa2e0-902e-4542-839f-04b73122e840	624	9df23153-2940-4e91-ad63-177afc61fd2b	4abb2169-d537-4acf-bd7b-3d3452c5170d	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-19 00:00:00	2024-11-19 00:00:00	2024-11-19 00:00:00	J.MUTHYALA RAJU	WDH2401360217	\N	under_warranty	\N	303	\N	\N	\N
dfdb1a77-f973-4f8b-b6ab-e46c1ae3b839	005fa2e0-902e-4542-839f-04b73122e840	618	13de0de6-7758-4c5e-9f78-4a469e25787b	34db407c-2423-4827-84ec-0fb2069c840e	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-18 00:00:00	2024-11-18 00:00:00	2024-11-18 00:00:00	J.SAMBA SIVARAO	WDH2403360755	\N	under_warranty	\N	195	\N	\N	\N
84707efb-b15c-430b-ac21-874ebefaf132	005fa2e0-902e-4542-839f-04b73122e840	435	7c762c86-bfd0-4799-85fa-b13cfa2e4164	ce4dd50f-089f-4443-bc62-8f899fcd0166	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-09-04 00:00:00	2024-09-04 00:00:00	2024-09-04 00:00:00	JONNA SATYANARAYANA	WDH2303360612	\N	under_warranty	\N	680	\N	\N	\N
3b0c3d88-eeed-4ef6-8f73-6cfea8719e5d	005fa2e0-902e-4542-839f-04b73122e840	585	3514306f-b50f-4b0d-8f5a-5e0eb16b6caa	63563fff-4a93-4a30-bce8-dad7e15ccb45	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-11 00:00:00	2024-11-11 00:00:00	2024-11-11 00:00:00	JONNA SRINU	WDH2401360412	\N	under_warranty	\N	415	\N	\N	\N
05e31340-6d6f-4c66-8c27-b1c0682ab5b3	005fa2e0-902e-4542-839f-04b73122e840	675	ce4faa1b-bde1-4aa1-97c8-19f2a857cf5f	4abb2169-d537-4acf-bd7b-3d3452c5170d	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-30 00:00:00	2024-11-30 00:00:00	2024-11-30 00:00:00	JUTTIGA MUTYALA RAJU	WDH2401360217	\N	under_warranty	\N	440	\N	\N	\N
c8cbc2c6-0f85-4955-a17b-da13f32800cf	005fa2e0-902e-4542-839f-04b73122e840	478	c8ae03f1-de1d-44ef-85ae-3e0b68158668	a6c7c8b1-8319-490a-b15e-a27763475cfc	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-10 00:00:00	2024-10-10 00:00:00	2024-10-10 00:00:00	K.V.V.SATYANARAYANA	WDH2303360093	\N	under_warranty	\N	531	\N	\N	\N
ef29db3f-9b29-4c65-8433-02b3ae9d05d5	005fa2e0-902e-4542-839f-04b73122e840	442	5fb15b36-eef7-4393-80ea-a52e3d35dad8	a6c7c8b1-8319-490a-b15e-a27763475cfc	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-09-14 00:00:00	2024-09-14 00:00:00	2024-09-14 00:00:00	K.V.VSATYANARAYANA	WDH2303360093	\N	under_warranty	\N	487	\N	\N	\N
3d563ff7-e6f5-43f2-9073-316a76047786	005fa2e0-902e-4542-839f-04b73122e840	:453	5fb15b36-eef7-4393-80ea-a52e3d35dad8	a6c7c8b1-8319-490a-b15e-a27763475cfc	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-09-27 00:00:00	2024-09-27 00:00:00	2024-09-27 00:00:00	K.V.VSATYANARAYANA	WDH2303360093	\N	under_warranty	\N	478	\N	\N	\N
ab6a09e3-102a-4f30-90fe-8bb03e334c69	005fa2e0-902e-4542-839f-04b73122e840	433	6abd6200-6132-4694-8667-eed6f95a0bb7	3dcbd39b-436b-43a9-85d0-e25d65581947	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-08-27 00:00:00	2024-08-27 00:00:00	2024-08-27 00:00:00	KAKULA MUSALAIH	WDH2303360224	\N	under_warranty	\N	773	\N	\N	\N
e09c85ff-15f6-4cd0-a611-e0fdc1c3986b	005fa2e0-902e-4542-839f-04b73122e840	597	a0d9821a-7e01-4576-8b6e-44d7dc50f78b	b23fcec7-6b87-4e62-9a90-48ca433ea043	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-13 00:00:00	2024-11-13 00:00:00	2024-11-13 00:00:00	KANDREGULA NARASIMHA SWAMY	WDH2404560243	\N	under_warranty	\N	139	\N	\N	\N
10361f45-f4a7-4b34-b274-fe8fb31a544a	005fa2e0-902e-4542-839f-04b73122e840	635	a0d9821a-7e01-4576-8b6e-44d7dc50f78b	b23fcec7-6b87-4e62-9a90-48ca433ea043	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-20 00:00:00	2024-11-20 00:00:00	2024-11-20 00:00:00	KANDREGULA NARASIMHA SWAMY	WDH2404560243	\N	under_warranty	\N	173	\N	\N	\N
e2c50eac-a4ab-4f69-8822-e2a42e9c947c	005fa2e0-902e-4542-839f-04b73122e840	425	3e9d276f-eeb9-443b-b451-f7cfdf3f906b	3f06180e-7d87-4e0d-b992-68cd05691264	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-06-24 00:00:00	2024-06-24 00:00:00	2024-06-24 00:00:00	KANDREGULA RAJU	WDH2304060489	\N	under_warranty	\N	663	\N	\N	\N
6a0cd172-9e23-48e3-85e2-63d0328174cb	005fa2e0-902e-4542-839f-04b73122e840	445	3e9d276f-eeb9-443b-b451-f7cfdf3f906b	3f06180e-7d87-4e0d-b992-68cd05691264	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-09-16 00:00:00	2024-09-16 00:00:00	2024-09-16 00:00:00	KANDREGULA RAJU	WDH2304060489	\N	under_warranty	\N	665	\N	\N	\N
a909e88e-ca0b-4348-a739-82a40c3b40aa	005fa2e0-902e-4542-839f-04b73122e840	538	3e9d276f-eeb9-443b-b451-f7cfdf3f906b	3f06180e-7d87-4e0d-b992-68cd05691264	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-03 00:00:00	2024-11-03 00:00:00	2024-11-03 00:00:00	KANDREGULA RAJU	WDH2304060489	\N	under_warranty	\N	741	\N	\N	\N
82295a36-018b-4b0c-b49b-e819a2f95c18	005fa2e0-902e-4542-839f-04b73122e840	484	157c1041-9b65-4884-a029-2ea2f1e25d06	ef86a925-fc4a-466f-8413-4373b8bb0dc4	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-12 00:00:00	2024-10-12 00:00:00	2024-10-12 00:00:00	KANDREGULA RANGA RAO	WDH2401360303	\N	under_warranty	\N	366	\N	\N	\N
227951f8-d11b-4917-b23d-78c3b33d9260	005fa2e0-902e-4542-839f-04b73122e840	537	7d66b215-53f7-4563-bf85-d9bc74c8d739	a167d5ad-785b-4f24-a01e-98af88140ae5	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-03 00:00:00	2024-11-03 00:00:00	2024-11-03 00:00:00	KANTETHI KANTHARAO	WDH2402760266	\N	under_warranty	\N	396	\N	\N	\N
8b3c7d72-3e23-402a-86fa-5e74a6c11ce7	005fa2e0-902e-4542-839f-04b73122e840	511	b736d599-38ab-4579-882a-a848da1780d4	8d70ec28-c4b4-4740-a554-d1b988b4c282	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-26 00:00:00	2024-10-26 00:00:00	2024-10-26 00:00:00	KANTHETI NAGA MOUNIKA	WDH2404560221	\N	under_warranty	\N	52	\N	\N	\N
144ccefe-dc91-42d3-8902-768efe32cf42	005fa2e0-902e-4542-839f-04b73122e840	444	30f4065c-b0e7-4395-b799-a2388b0a758c	626eddf2-9874-45a9-8ec0-750db1348a29	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-09-17 00:00:00	2024-09-17 00:00:00	2024-09-17 00:00:00	KANTIPUDI RAJESH	WDH2303360659	\N	under_warranty	\N	752	\N	\N	\N
ff3f598d-517d-4630-85ca-fefe094acbc4	005fa2e0-902e-4542-839f-04b73122e840	428	e17ab7b0-964d-4ca4-ab90-d335ab93aefd	203aa275-4a64-4279-9d7d-f702047d43bb	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-07-11 00:00:00	2024-07-11 00:00:00	2024-07-11 00:00:00	KARINKI RAMAKRISHNA	WDH2304060487	\N	under_warranty	\N	752	\N	\N	\N
1a0dab05-879e-49ad-aab6-8124ebee3821	005fa2e0-902e-4542-839f-04b73122e840	429	e17ab7b0-964d-4ca4-ab90-d335ab93aefd	203aa275-4a64-4279-9d7d-f702047d43bb	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-07-12 00:00:00	2024-07-12 00:00:00	2024-07-12 00:00:00	KARINKI RAMAKRISHNA	WDH2304060487	\N	under_warranty	\N	752	\N	\N	\N
3b5cc2bb-e0a7-434c-a6da-d0064a11f14a	005fa2e0-902e-4542-839f-04b73122e840	522	e17ab7b0-964d-4ca4-ab90-d335ab93aefd	203aa275-4a64-4279-9d7d-f702047d43bb	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-30 00:00:00	2024-10-30 00:00:00	2024-10-30 00:00:00	KARINKI RAMAKRISHNA	WDH2304060487	\N	under_warranty	\N	781	\N	\N	\N
89b85a87-5616-48df-8045-aecabd247170	005fa2e0-902e-4542-839f-04b73122e840	637	68d8cb26-0d57-4b73-b271-b5570bc5b2ed	a9854b65-bab8-4358-aec0-4c63764140ea	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-21 00:00:00	2024-11-21 00:00:00	2024-11-21 00:00:00	KARUTURI RAMESH	WDH2404560299	\N	under_warranty	\N	208	\N	\N	\N
3495d0ce-e067-4b3a-9f14-72aef3df085c	005fa2e0-902e-4542-839f-04b73122e840	454	ad826e2a-bfd0-48de-a7c2-b51ad7a121a4	bd897505-5065-437c-943a-d4acfbaa3808	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-09-27 00:00:00	2024-09-27 00:00:00	2024-09-27 00:00:00	KASANGI KRISHNAMURTHY	WDH2303360642	\N	under_warranty	\N	781	\N	\N	\N
e4fdcabf-13e2-4c8f-bac5-b5cee97c36fd	005fa2e0-902e-4542-839f-04b73122e840	559	24df1732-6f67-4135-95aa-3cafbe576350	54a5f761-5690-4124-b352-aa79f9c163d6	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-06 00:00:00	2024-11-06 00:00:00	2024-11-06 00:00:00	KATTA NAGENDRA SWAMY	WDH2305260245	\N	under_warranty	\N	558	\N	\N	\N
57f31939-dee9-4477-b8d9-a8e2581018e6	005fa2e0-902e-4542-839f-04b73122e840	592	24df1732-6f67-4135-95aa-3cafbe576350	54a5f761-5690-4124-b352-aa79f9c163d6	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-12 00:00:00	2024-11-12 00:00:00	2024-11-12 00:00:00	KATTA NAGENDRA SWAMY	WDH2305260245	\N	under_warranty	\N	558	\N	\N	\N
8c3a8f4d-cfd5-4494-be71-4b96658c114c	005fa2e0-902e-4542-839f-04b73122e840	603	24df1732-6f67-4135-95aa-3cafbe576350	54a5f761-5690-4124-b352-aa79f9c163d6	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-15 00:00:00	2024-11-15 00:00:00	2024-11-15 00:00:00	KATTA NAGENDRA SWAMY	WDH2305260245	\N	under_warranty	\N	558	\N	\N	\N
ae0e11ec-b287-42d4-ad61-2c579e164bc6	005fa2e0-902e-4542-839f-04b73122e840	666	24df1732-6f67-4135-95aa-3cafbe576350	54a5f761-5690-4124-b352-aa79f9c163d6	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-28 00:00:00	2024-11-28 00:00:00	2024-11-28 00:00:00	KATTA NAGENDRA SWAMY	WDH2305260245	\N	under_warranty	\N	558	\N	\N	\N
44385a9f-357c-4e73-b50d-63ab78c7d3fb	005fa2e0-902e-4542-839f-04b73122e840	681	08e13bf3-802f-4365-864b-04f225e033d7	c1810bb1-e173-44f7-a9f8-a1f059459ee1	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-12-02 00:00:00	2024-12-02 00:00:00	2024-12-02 00:00:00	KATTA SAI RAMA KRISHNA	WDH2406360212	\N	under_warranty	\N	222	\N	\N	\N
390fbe11-1997-468f-8b5c-166d3f1e046e	005fa2e0-902e-4542-839f-04b73122e840	660	59da6913-7edb-4de8-8a0d-6fedcc069179	0d2fba44-4ef6-46a0-922f-7a7164dade79	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-27 00:00:00	2024-11-27 00:00:00	2024-11-27 00:00:00	KAVALA RAMBABU	WDH2401360427	\N	under_warranty	\N	362	\N	\N	\N
87946bbf-5240-430c-ad0f-3492d005bda4	005fa2e0-902e-4542-839f-04b73122e840	685	59da6913-7edb-4de8-8a0d-6fedcc069179	0d2fba44-4ef6-46a0-922f-7a7164dade79	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-12-03 00:00:00	2024-12-03 00:00:00	2024-12-03 00:00:00	KAVALA RAMBABU	WDH2401360427	\N	under_warranty	\N	428	\N	\N	\N
5a49fab0-327a-40db-91e9-90d6bb7922b6	005fa2e0-902e-4542-839f-04b73122e840	465	99c137c2-44e9-4825-b968-8ab539c87177	203aa275-4a64-4279-9d7d-f702047d43bb	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-04 00:00:00	2024-10-04 00:00:00	2024-10-04 00:00:00	KCH VENKAT LAKSHMI	WDH2304060487	\N	under_warranty	\N	755	\N	\N	\N
b13dc882-20fb-45c2-ac4c-e3753404d130	005fa2e0-902e-4542-839f-04b73122e840	468	99c137c2-44e9-4825-b968-8ab539c87177	203aa275-4a64-4279-9d7d-f702047d43bb	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-07 00:00:00	2024-10-07 00:00:00	2024-10-07 00:00:00	KCH VENKAT LAKSHMI	WDH2304060487	\N	under_warranty	\N	755	\N	\N	\N
ad0cfc10-2f9f-4a0a-924a-c0d7477361dd	005fa2e0-902e-4542-839f-04b73122e840	233	398b2cc8-34ee-4cf8-ab87-10e5c98dcd98	f8a9de83-36bb-4146-aeb1-6753f7ab3d34	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-12-13 00:00:00	2024-12-13 00:00:00	2024-12-13 00:00:00	kch venkatalakshmi	WDH2200965027	\N	under_warranty	\N	662	\N	\N	\N
69f8f1f1-b6a9-4d61-b419-7a35b31c55d0	005fa2e0-902e-4542-839f-04b73122e840	488	65d238d9-970d-475d-907a-df0cbc1740e2	cff31681-24ce-4363-a408-baa15e7ff8c5	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-01 00:00:00	2024-11-01 00:00:00	2024-11-01 00:00:00	KENGUVA SATYANARAYANA	WDH2404560246	\N	under_warranty	\N	52	\N	\N	\N
7fc6da2b-1310-43c9-bb3b-f468a719a840	005fa2e0-902e-4542-839f-04b73122e840	540	b9c49222-4faa-414e-9727-46334e0e1632	8caf2079-d220-4d37-9190-08fbab1526e2	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-03 00:00:00	2024-11-03 00:00:00	2024-11-03 00:00:00	KOLA DHANRAJ	WDH2404560284	\N	under_warranty	\N	252	\N	\N	\N
df06a6f5-ca20-4791-8bd9-f70729779d59	005fa2e0-902e-4542-839f-04b73122e840	612	b9c49222-4faa-414e-9727-46334e0e1632	8caf2079-d220-4d37-9190-08fbab1526e2	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-17 00:00:00	2024-11-17 00:00:00	2024-11-17 00:00:00	KOLA DHANRAJ	WDH2404560284	\N	under_warranty	\N	418	\N	\N	\N
4fce8e8a-3853-486b-8ffb-e2b907558981	005fa2e0-902e-4542-839f-04b73122e840	580	cca8dab6-fffe-4ec5-abab-664869fa52cb	5b9e79ae-a6de-4c29-bbfb-23944781c11a	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-09 00:00:00	2024-11-09 00:00:00	2024-11-09 00:00:00	KONDA NAGA SUBRAMANYAM MURALI KRISHNA	WDH2403360443	\N	under_warranty	\N	275	\N	\N	\N
ee52b081-e20a-488e-8eac-7ad6d4dc26c4	005fa2e0-902e-4542-839f-04b73122e840	593	cca8dab6-fffe-4ec5-abab-664869fa52cb	5b9e79ae-a6de-4c29-bbfb-23944781c11a	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-13 00:00:00	2024-11-13 00:00:00	2024-11-13 00:00:00	KONDA NAGA SUBRAMANYAM MURALI KRISHNA	WDH2403360443	\N	under_warranty	\N	275	\N	\N	\N
e9d76b08-42a0-4452-86b5-b37f2e19f661	005fa2e0-902e-4542-839f-04b73122e840	461	c5ea3337-d692-49c4-8f86-54c95eafc3bb	8449b17e-1ecb-409f-b4d6-e355ab333469	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-02 00:00:00	2024-10-02 00:00:00	2024-10-02 00:00:00	KOPPANAPUDI RAMBABU	WDH2303360067	\N	under_warranty	\N	754	\N	\N	\N
4bf74779-5148-4794-9edc-f9566bdc6889	005fa2e0-902e-4542-839f-04b73122e840	548	e498d23c-536d-4168-af95-3eeee3302b77	28f5beeb-656c-4676-8fd4-85624a8c7a88	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-05 00:00:00	2024-11-05 00:00:00	2024-11-05 00:00:00	KOVVURI DHANA LAXMI	WDH2303360122	\N	under_warranty	\N	728	\N	\N	\N
8d6071c7-a1f7-4459-8ad5-579192321bb4	005fa2e0-902e-4542-839f-04b73122e840	604	e498d23c-536d-4168-af95-3eeee3302b77	28f5beeb-656c-4676-8fd4-85624a8c7a88	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-15 00:00:00	2024-11-15 00:00:00	2024-11-15 00:00:00	KOVVURI DHANA LAXMI	WDH2303360122	\N	under_warranty	\N	745	\N	\N	\N
a4b4ad26-de64-4147-909a-99f8cbb588dd	005fa2e0-902e-4542-839f-04b73122e840	500	c2a0a349-6244-4db3-87fe-3dd67e861a3b	28f5beeb-656c-4676-8fd4-85624a8c7a88	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-21 00:00:00	2024-10-21 00:00:00	2024-10-21 00:00:00	KOVVURI DHANALAKSHMI	WDH2303360122	\N	under_warranty	\N	614	\N	\N	\N
6a65607f-2f37-462f-9ee4-7530613c42ab	005fa2e0-902e-4542-839f-04b73122e840	536	87ecda18-a893-494a-b746-b8cc5f899a20	28f5beeb-656c-4676-8fd4-85624a8c7a88	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-02 00:00:00	2024-11-02 00:00:00	2024-11-02 00:00:00	KOVVURI DHANALAXMI	WDH2303360122	\N	under_warranty	\N	703	\N	\N	\N
e6f626fa-a750-4363-9327-cca15868545f	005fa2e0-902e-4542-839f-04b73122e840	457	b38ae7bc-2348-42ea-9d93-fa3d141ea3f5	3e56c0c3-236a-4c00-94d4-625d1366fef6	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-09-29 00:00:00	2024-09-29 00:00:00	2024-09-29 00:00:00	MADDURI DURGA RAO	WDH2303360242	\N	under_warranty	\N	548	\N	\N	\N
7a7616c5-40a3-4da2-8bc7-fa973ae903dc	005fa2e0-902e-4542-839f-04b73122e840	499	9cc67f25-f4f6-4a20-a502-099f7dc55214	3e56c0c3-236a-4c00-94d4-625d1366fef6	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-21 00:00:00	2024-10-21 00:00:00	2024-10-21 00:00:00	MADDURI DURGARAO	WDH2303360242	\N	under_warranty	\N	707	\N	\N	\N
5b593e5d-0c87-4f2b-9847-9869c46fcf9e	005fa2e0-902e-4542-839f-04b73122e840	633	18a19cc8-7258-4656-adf6-0e02f149df4b	51f240c9-26cb-4045-9801-a5bd37713c1c	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-20 00:00:00	2024-11-20 00:00:00	2024-11-20 00:00:00	MAJJI ADINARAYANA	WDH240360057	\N	under_warranty	\N	640	\N	\N	\N
4f5196fa-d5fa-4f54-88c3-5a92c6462175	005fa2e0-902e-4542-839f-04b73122e840	498	76037e3d-ceb1-4fa7-94e5-35173de2f107	a0efef99-86dc-4110-b2af-3fa6494519a5	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-22 00:00:00	2024-10-22 00:00:00	2024-10-22 00:00:00	MANUKONDA SRINU	WDH2401360050	\N	under_warranty	\N	369	\N	\N	\N
7d4357ed-32ee-4d44-8bf7-b65440ec5f55	005fa2e0-902e-4542-839f-04b73122e840	571	76037e3d-ceb1-4fa7-94e5-35173de2f107	a0efef99-86dc-4110-b2af-3fa6494519a5	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-08 00:00:00	2024-11-08 00:00:00	2024-11-08 00:00:00	MANUKONDA SRINU	WDH2401360050	\N	under_warranty	\N	457	\N	\N	\N
99dd5c35-5c5e-4279-992e-3366cfa188bc	005fa2e0-902e-4542-839f-04b73122e840	616	76037e3d-ceb1-4fa7-94e5-35173de2f107	a0efef99-86dc-4110-b2af-3fa6494519a5	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-18 00:00:00	2024-11-18 00:00:00	2024-11-18 00:00:00	MANUKONDA SRINU	WDH2401360050	\N	under_warranty	\N	528	\N	\N	\N
9859567d-7f95-4ed7-a1c1-08ef7f79117c	005fa2e0-902e-4542-839f-04b73122e840	602	76037e3d-ceb1-4fa7-94e5-35173de2f107	2ea726ca-8526-4497-a746-d8f05eb75543	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-15 00:00:00	2024-11-15 00:00:00	2024-11-15 00:00:00	MANUKONDA SRINU	WDH2402760254	\N	under_warranty	\N	230	\N	\N	\N
eb1d7e10-159a-4c00-bdfe-054150702ca8	005fa2e0-902e-4542-839f-04b73122e840	572	3f9a96da-af3d-4d70-bbb9-428c3d73e0cf	1a73931e-36b8-4551-9b95-185edefe7936	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-08 00:00:00	2024-11-08 00:00:00	2024-11-08 00:00:00	MARAPATLA VEERAJU	WDH2303360185	\N	under_warranty	\N	792	\N	\N	\N
f0980914-c8e9-4466-96bc-96e5b8c09551	005fa2e0-902e-4542-839f-04b73122e840	450	84a566f0-a98d-45f2-9b31-0344a47d3536	1a73931e-36b8-4551-9b95-185edefe7936	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-09-24 00:00:00	2024-09-24 00:00:00	2024-09-24 00:00:00	MARAPATLA VERAJU	WDH2303360185	\N	under_warranty	\N	770	\N	\N	\N
dda7c7bf-9470-4650-b549-c2a74f9714c8	005fa2e0-902e-4542-839f-04b73122e840	672	7637620e-c776-4fcf-834e-8e5e2000c3ab	0dc48fbf-0bf0-43db-a349-5a645536fa66	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-30 00:00:00	2024-11-30 00:00:00	2024-11-30 00:00:00	MARISETTI RAMANJANEYULU	WDH2404560273	\N	under_warranty	\N	227	\N	\N	\N
c1b129e7-30c0-4bdd-85e6-1b0f80e3d237	005fa2e0-902e-4542-839f-04b73122e840	467	f7202f4e-6a13-4a08-9020-90da53353003	08b74252-674f-4033-b48d-2742583e50d3	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-05 00:00:00	2024-10-05 00:00:00	2024-10-05 00:00:00	MEDISETTI NAGAMANI	WDH2401360397	\N	under_warranty	\N	482	\N	\N	\N
939779dc-40eb-4cca-a54c-e9b1cab85663	005fa2e0-902e-4542-839f-04b73122e840	472	f7202f4e-6a13-4a08-9020-90da53353003	08b74252-674f-4033-b48d-2742583e50d3	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-08 00:00:00	2024-10-08 00:00:00	2024-10-08 00:00:00	MEDISETTI NAGAMANI	WDH2401360397	\N	under_warranty	\N	507	\N	\N	\N
240aa388-b13f-4318-a188-6df3efe690f4	005fa2e0-902e-4542-839f-04b73122e840	476	f7202f4e-6a13-4a08-9020-90da53353003	08b74252-674f-4033-b48d-2742583e50d3	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-09 00:00:00	2024-10-09 00:00:00	2024-10-09 00:00:00	MEDISETTI NAGAMANI	WDH2401360397	\N	under_warranty	\N	520	\N	\N	\N
098cf213-abef-4102-802f-0ed73154d191	005fa2e0-902e-4542-839f-04b73122e840	535	f7202f4e-6a13-4a08-9020-90da53353003	08b74252-674f-4033-b48d-2742583e50d3	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-02 00:00:00	2024-11-02 00:00:00	2024-11-02 00:00:00	MEDISETTI NAGAMANI	WDH2401360397	\N	under_warranty	\N	596	\N	\N	\N
09f4f3ca-9ee0-4319-8fcc-d4402dcfa364	005fa2e0-902e-4542-839f-04b73122e840	646	f7202f4e-6a13-4a08-9020-90da53353003	08b74252-674f-4033-b48d-2742583e50d3	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-23 00:00:00	2024-11-23 00:00:00	2024-11-23 00:00:00	MEDISETTI NAGAMANI	WDH2401360397	\N	under_warranty	\N	673	\N	\N	\N
d524110f-8974-4c3f-9700-bec923999ffb	005fa2e0-902e-4542-839f-04b73122e840	647	f7202f4e-6a13-4a08-9020-90da53353003	08b74252-674f-4033-b48d-2742583e50d3	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-25 00:00:00	2024-11-25 00:00:00	2024-11-25 00:00:00	MEDISETTI NAGAMANI	WDH2401360397	\N	under_warranty	\N	674	\N	\N	\N
45056fb3-b903-4960-aa39-7a8a88071bb1	005fa2e0-902e-4542-839f-04b73122e840	490	08d688e3-19a4-44be-8b57-fa1e2e80598f	08b74252-674f-4033-b48d-2742583e50d3	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-16 00:00:00	2024-10-16 00:00:00	2024-10-16 00:00:00	MEDTI NAGAMANI	WDH2401360397	\N	under_warranty	\N	563	\N	\N	\N
067c3dd6-2a38-41ac-885e-e3016cf153c7	005fa2e0-902e-4542-839f-04b73122e840	434	4da385c7-7416-459b-b863-924a92775f83	51617ee8-a3be-4132-a4fe-f66d22bbdb9a	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-09-04 00:00:00	2024-09-04 00:00:00	2024-09-04 00:00:00	NARAMAMIDI SRINU	WDH2401360218	\N	under_warranty	\N	390	\N	\N	\N
6b52d0ae-c383-47ff-a7ae-3c82d8ba2482	005fa2e0-902e-4542-839f-04b73122e840	586	4da385c7-7416-459b-b863-924a92775f83	51617ee8-a3be-4132-a4fe-f66d22bbdb9a	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-11 00:00:00	2024-11-11 00:00:00	2024-11-11 00:00:00	NARAMAMIDI SRINU	WDH2401360218	\N	under_warranty	\N	689	\N	\N	\N
a3497a27-2e4b-452a-9f1f-d24653399b86	005fa2e0-902e-4542-839f-04b73122e840	640	d1da587e-27be-4a4b-bbd9-cf6320f6e0b5	159278b5-a9ce-4f4e-9f7a-894e90a324dc	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-21 00:00:00	2024-11-21 00:00:00	2024-11-21 00:00:00	NARNI SHANKAR RAO	WDH2404560125	\N	under_warranty	\N	244	\N	\N	\N
ca1fe970-a1eb-4c52-8c86-1f0b804a9254	005fa2e0-902e-4542-839f-04b73122e840	644	3a53de45-4b08-40ad-a341-775991282113	159278b5-a9ce-4f4e-9f7a-894e90a324dc	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-23 00:00:00	2024-11-23 00:00:00	2024-11-23 00:00:00	NARNI SHANKHAR RAO	WDH2404560125	\N	under_warranty	\N	255	\N	\N	\N
0afc381e-c9fd-42c4-a43b-c0182f1496f4	005fa2e0-902e-4542-839f-04b73122e840	659	68d3043a-475e-4681-b8d4-a8ce5d5bede6	c90515b0-4d37-4701-aac8-e111bef533aa	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-27 00:00:00	2024-11-27 00:00:00	2024-11-27 00:00:00	NICHINAGOLLA VENKATA RAMANA	WDH2402760244	\N	under_warranty	\N	292	\N	\N	\N
bfec8a18-d9f7-41a2-b1f1-bf3772c06b44	005fa2e0-902e-4542-839f-04b73122e840	655	db494bd6-9b3f-4118-8d5c-2f8c041efe76	988fb29c-091b-4a5b-94c1-f9e204d7e8de	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-26 00:00:00	2024-11-26 00:00:00	2024-11-26 00:00:00	NICHINAKOLLA GANAPATHI	WDH2401360377	\N	under_warranty	\N	339	\N	\N	\N
2f25559a-d660-4901-8183-b62cbd2d5e33	005fa2e0-902e-4542-839f-04b73122e840	566	c1944cf4-00be-4837-a596-8cbc141aeb40	988fb29c-091b-4a5b-94c1-f9e204d7e8de	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-07 00:00:00	2024-11-07 00:00:00	2024-11-07 00:00:00	NICHINOKALA GANAPATHY	WDH2401360377	\N	under_warranty	\N	334	\N	\N	\N
10aebab3-2dcb-491a-9384-0e3eb12b37e0	005fa2e0-902e-4542-839f-04b73122e840	534	0b776384-895f-4989-895c-71957e78add5	827f987a-bbd4-4051-9ba2-9fb3b66751d1	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-02 00:00:00	2024-11-02 00:00:00	2024-11-02 00:00:00	OLUSETTI VENKATESH	WDH2403360177	\N	under_warranty	\N	232	\N	\N	\N
0a03c49b-7c40-46e5-8e25-21fdfa6febbd	005fa2e0-902e-4542-839f-04b73122e840	560	0b776384-895f-4989-895c-71957e78add5	827f987a-bbd4-4051-9ba2-9fb3b66751d1	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-06 00:00:00	2024-11-06 00:00:00	2024-11-06 00:00:00	OLUSETTI VENKATESH	WDH2403360177	\N	under_warranty	\N	272	\N	\N	\N
2deb1fd2-709c-4fc4-9e42-25eeb39df663	005fa2e0-902e-4542-839f-04b73122e840	632	c66e4261-e37e-42ae-8242-3db774ed39f0	50b61a15-ec88-4dbc-ac85-e0cc69d36c92	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-20 00:00:00	2024-11-20 00:00:00	2024-11-20 00:00:00	PAIDIMUKALA SURYACHANDARRAO	WDH2303360108	\N	under_warranty	\N	786	\N	\N	\N
c4552683-bd2f-46a1-b949-9cf37aa2ffb0	005fa2e0-902e-4542-839f-04b73122e840	649	382fed8a-cd9e-4b33-beac-6eb441032184	e2b11e56-16f5-4a8f-872a-6d9e306f0b89	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-25 00:00:00	2024-11-25 00:00:00	2024-11-25 00:00:00	PAKKIRI RAMBABU(SR AGROS)	WDH24013360410	\N	under_warranty	\N	166	\N	\N	\N
e8006cdb-0c21-46e9-9119-82ff94759d0e	005fa2e0-902e-4542-839f-04b73122e840	664	382fed8a-cd9e-4b33-beac-6eb441032184	e2b11e56-16f5-4a8f-872a-6d9e306f0b89	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-28 00:00:00	2024-11-28 00:00:00	2024-11-28 00:00:00	PAKKIRI RAMBABU(SR AGROS)	WDH24013360410	\N	under_warranty	\N	453	\N	\N	\N
e634e2dc-83a5-49ca-8c5f-137ec9f86878	005fa2e0-902e-4542-839f-04b73122e840	682	3cff917c-1c86-4450-a42a-64bcef02f39a	bc5f87eb-99c1-41dc-b12e-73b7fea10005	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-12-02 00:00:00	2024-12-02 00:00:00	2024-12-02 00:00:00	PAMIREDDY VENKATA REDDY	WDH2404560242	\N	under_warranty	\N	416	\N	\N	\N
97ac186d-c621-4052-9099-c4b025f0cf17	005fa2e0-902e-4542-839f-04b73122e840	430	0718b8cc-6906-4b3c-807f-3133d6d24d34	07407342-18a9-45f0-84b1-f6adf9e57d65	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-07-16 00:00:00	2024-07-16 00:00:00	2024-07-16 00:00:00	PASUMARTHI VENKATA RAMANA 	WDH2401360099	\N	under_warranty	\N	381	\N	\N	\N
73f91f2b-6b4b-4d76-aff6-02031f01598e	005fa2e0-902e-4542-839f-04b73122e840	557	0718b8cc-6906-4b3c-807f-3133d6d24d34	07407342-18a9-45f0-84b1-f6adf9e57d65	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-06 00:00:00	2024-11-06 00:00:00	2024-11-06 00:00:00	PASUMARTHI VENKATA RAMANA	WDH2401360099	\N	under_warranty	\N	453	\N	\N	\N
f94d1637-e480-4b1d-ad87-3adf6609bf6f	005fa2e0-902e-4542-839f-04b73122e840	669	0718b8cc-6906-4b3c-807f-3133d6d24d34	07407342-18a9-45f0-84b1-f6adf9e57d65	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-28 00:00:00	2024-11-28 00:00:00	2024-11-28 00:00:00	PASUMARTHI VENKATA RAMANA	WDH2401360099	\N	under_warranty	\N	631	\N	\N	\N
585399b3-3499-4c9a-bea2-efeaf7d5fe26	005fa2e0-902e-4542-839f-04b73122e840	673	0718b8cc-6906-4b3c-807f-3133d6d24d34	07407342-18a9-45f0-84b1-f6adf9e57d65	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-30 00:00:00	2024-11-30 00:00:00	2024-11-30 00:00:00	PASUMARTHI VENKATA RAMANA	WDH2401360099	\N	under_warranty	\N	631	\N	\N	\N
9a4684ba-92e0-4291-97d5-ee40a1a8c4d4	005fa2e0-902e-4542-839f-04b73122e840	651	a4739340-c62d-49bb-ae66-4c68bda1e789	a4641a6d-dd0d-48c0-bbc2-f4966eb35192	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-25 00:00:00	2024-11-25 00:00:00	2024-11-25 00:00:00	PASUPULETI ANIL	WDH2403360156	\N	under_warranty	\N	211	\N	\N	\N
d783a95f-8f98-47f1-b7c5-0de45141e83c	005fa2e0-902e-4542-839f-04b73122e840	530	0666099f-1c30-41ea-9120-e17cc42c6f9a	07d445c8-f94c-4247-b891-00dfa9e0700f	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-02 00:00:00	2024-11-02 00:00:00	2024-11-02 00:00:00	PASUPULETI BHAVANI SHANKAR	WDH2404560203	\N	under_warranty	\N	2	\N	\N	\N
ad803842-4ef8-486f-a5d2-46f15c33cae7	005fa2e0-902e-4542-839f-04b73122e840	648	3417ea9e-879b-48fb-a8a9-51ff76697b17	583ff10d-ec0a-48be-9a83-00de913fb7d8	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-25 00:00:00	2024-11-25 00:00:00	2024-11-25 00:00:00	PEDDISETTI RATNALARAJU	WDH2401360004	\N	under_warranty	\N	455	\N	\N	\N
8cd82cfd-1c8c-4982-85db-0863e5aafe1e	005fa2e0-902e-4542-839f-04b73122e840	470	ca02b5f6-bfe5-428a-94ca-f87ebd955a20	9867b22c-673a-4d6e-a688-5b4864ade2f6	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-07 00:00:00	2024-10-07 00:00:00	2024-10-07 00:00:00	PENTIBOYINA VENKAT LAKSHMI	WDH2305260248	\N	under_warranty	\N	658	\N	\N	\N
5507130f-19f6-4b72-a1a9-92086c116d0f	005fa2e0-902e-4542-839f-04b73122e840	525	bacbe4dc-8479-43fa-8d1e-460113629b67	9867b22c-673a-4d6e-a688-5b4864ade2f6	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-02 00:00:00	2024-11-02 00:00:00	2024-11-02 00:00:00	PENTIBOYINA VENKAT LAXMI	WDH2305260248	\N	under_warranty	\N	675	\N	\N	\N
6d1e2ab1-ef11-4b19-8ad4-06075021f5d1	005fa2e0-902e-4542-839f-04b73122e840	661	cddf50c6-cd3d-4b87-9e00-5fcac920e3c4	9867b22c-673a-4d6e-a688-5b4864ade2f6	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-27 00:00:00	2024-11-27 00:00:00	2024-11-27 00:00:00	PENTIBOYINA VENKATLAKSHMI	WDH2305260248	\N	under_warranty	\N	761	\N	\N	\N
42a55ddb-04dd-4401-b184-d3a32bdaf2df	005fa2e0-902e-4542-839f-04b73122e840	643	e395f6ba-5dec-40bc-ad7c-2c5e4a4b191c	452cbb7a-910c-47aa-ba6e-cfd100b51e29	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-22 00:00:00	2024-11-22 00:00:00	2024-11-22 00:00:00	PILLA BHULAKSHMI	WDH2404560274	\N	under_warranty	\N	250	\N	\N	\N
9b4b6bb0-a310-480c-b3ac-c4a0a0b59575	005fa2e0-902e-4542-839f-04b73122e840	577	702d41f7-60ff-4112-b1fe-ee147f8d4c55	a7e5d530-65de-46d2-987e-cc3147246ee6	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-09 00:00:00	2024-11-09 00:00:00	2024-11-09 00:00:00	PILLA SOMESWAR RAO	WDH2303360637	\N	under_warranty	\N	719	\N	\N	\N
8b787464-24e5-4b21-ab41-24ec8d8d798b	005fa2e0-902e-4542-839f-04b73122e840	596	702d41f7-60ff-4112-b1fe-ee147f8d4c55	a7e5d530-65de-46d2-987e-cc3147246ee6	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-13 00:00:00	2024-11-13 00:00:00	2024-11-13 00:00:00	PILLA SOMESWAR RAO	WDH2303360637	\N	under_warranty	\N	763	\N	\N	\N
7688a160-7dae-4155-b786-d860c34457cc	005fa2e0-902e-4542-839f-04b73122e840	432	8c075030-1c9b-4135-99ff-1f112b5c0349	a7e5d530-65de-46d2-987e-cc3147246ee6	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-08-24 00:00:00	2024-08-24 00:00:00	2024-08-24 00:00:00	PILLA SOMESWARAO	WDH2303360637	\N	under_warranty	\N	699	\N	\N	\N
c27c0d93-ffcf-4b35-826a-7dd029884076	005fa2e0-902e-4542-839f-04b73122e840	494	d087e5a1-978b-4f6d-9a54-8554e4f4b659	a7e5d530-65de-46d2-987e-cc3147246ee6	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-19 00:00:00	2024-10-19 00:00:00	2024-10-19 00:00:00	PILLA SOMESWARRAO	WDH2303360637	\N	under_warranty	\N	719	\N	\N	\N
5dc6b16d-d4c4-48bc-b2f4-dd73eb728b3c	005fa2e0-902e-4542-839f-04b73122e840	545	7d62d3c3-2730-406c-a239-271089c1f99e	3210fe08-ee6d-43bd-81b0-c75145648939	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-04 00:00:00	2024-11-04 00:00:00	2024-11-04 00:00:00	PILLI VISHNU MURTHY	WDH2303360133	\N	under_warranty	\N	732	\N	\N	\N
d9748b28-7336-4c25-85ca-cf9226591208	005fa2e0-902e-4542-839f-04b73122e840	579	d72b274a-2f54-445b-849a-c713a4709aee	3210fe08-ee6d-43bd-81b0-c75145648939	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-09 00:00:00	2024-11-09 00:00:00	2024-11-09 00:00:00	PILLI VISHNUMURTHY	WDH2303360133	\N	under_warranty	\N	760	\N	\N	\N
6aa7cc23-3625-4cd0-9782-b4ad2ce4ce17	005fa2e0-902e-4542-839f-04b73122e840	590	d72b274a-2f54-445b-849a-c713a4709aee	24e83b37-6b64-4cbe-b6c6-c31761d24905	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-12 00:00:00	2024-11-12 00:00:00	2024-11-12 00:00:00	PILLI VISHNUMURTHY	WDH32902084A	\N	under_warranty	\N	771	\N	\N	\N
3fa8399a-fc39-47ce-a65e-8844dca68466	005fa2e0-902e-4542-839f-04b73122e840	634	2c925ded-1116-4228-9133-29a247f98b7e	96c00f72-abea-4293-b7a0-f237dbf3ccaf	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-20 00:00:00	2024-11-20 00:00:00	2024-11-20 00:00:00	REDNAM DURGA BHAVANI	WDH2404560211	\N	under_warranty	\N	208	\N	\N	\N
0ea5fcae-e4e0-4366-a205-3470c3a57555	005fa2e0-902e-4542-839f-04b73122e840	434	04282e11-d93f-40a9-a06d-2afd5ae54ca2	858b2139-b16b-4f33-b34f-71c3b8c000bd	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-09-02 00:00:00	2024-09-02 00:00:00	2024-09-02 00:00:00	SIDDAGANI SRINU	WDH2303360192	\N	under_warranty	\N	652	\N	\N	\N
012b1a06-24ee-457c-a123-a67482b5cda5	005fa2e0-902e-4542-839f-04b73122e840	438	7272b501-e149-4952-a356-80810d920c76	ba826923-51a9-4f36-92c4-55d45f2e6bcf	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-09-10 00:00:00	2024-09-10 00:00:00	2024-09-10 00:00:00	SIRIGISETTI PRASAD	WDH2303360621	\N	under_warranty	\N	737	\N	\N	\N
003753ec-ef5d-4a82-bf56-092e3236cb07	005fa2e0-902e-4542-839f-04b73122e840	483	7272b501-e149-4952-a356-80810d920c76	ba826923-51a9-4f36-92c4-55d45f2e6bcf	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-12 00:00:00	2024-10-12 00:00:00	2024-10-12 00:00:00	SIRIGISETTI PRASAD	WDH2303360621	\N	under_warranty	\N	781	\N	\N	\N
46d893e8-fe0a-4325-8b96-099b44a5124a	005fa2e0-902e-4542-839f-04b73122e840	491	7272b501-e149-4952-a356-80810d920c76	ba826923-51a9-4f36-92c4-55d45f2e6bcf	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-18 00:00:00	2024-10-18 00:00:00	2024-10-18 00:00:00	SIRIGISETTI PRASAD	WDH2303360621	\N	under_warranty	\N	791	\N	\N	\N
468213e2-ca15-496e-a9d6-a1d5e7e0143b	005fa2e0-902e-4542-839f-04b73122e840	539	7272b501-e149-4952-a356-80810d920c76	ba826923-51a9-4f36-92c4-55d45f2e6bcf	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-03 00:00:00	2024-11-03 00:00:00	2024-11-03 00:00:00	SIRIGISETTI PRASAD	WDH2303360621	\N	under_warranty	\N	791	\N	\N	\N
10f56f69-6ca8-4509-9578-4e41af507425	005fa2e0-902e-4542-839f-04b73122e840	455	54194b19-5c77-454e-b720-56396da60719	62b0608f-c968-4b09-99cb-a8178e2f1546	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-09-28 00:00:00	2024-09-28 00:00:00	2024-09-28 00:00:00	SOMISETTI MAHALAKSHMI	WDH2304060247	\N	under_warranty	\N	578	\N	\N	\N
3cc08ed0-4f7f-49fa-8779-d55cb81ff8fd	005fa2e0-902e-4542-839f-04b73122e840	466	54194b19-5c77-454e-b720-56396da60719	62b0608f-c968-4b09-99cb-a8178e2f1546	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-04 00:00:00	2024-10-04 00:00:00	2024-10-04 00:00:00	SOMISETTI MAHALAKSHMI	WDH2304060247	\N	under_warranty	\N	616	\N	\N	\N
ff4d4298-1717-4412-ab27-c066976dc8d5	005fa2e0-902e-4542-839f-04b73122e840	493	54194b19-5c77-454e-b720-56396da60719	62b0608f-c968-4b09-99cb-a8178e2f1546	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-19 00:00:00	2024-10-19 00:00:00	2024-10-19 00:00:00	SOMISETTI MAHALAKSHMI	WDH2304060247	\N	under_warranty	\N	746	\N	\N	\N
c03937fa-c992-463c-8802-66767cc65b09	005fa2e0-902e-4542-839f-04b73122e840	496	54194b19-5c77-454e-b720-56396da60719	62b0608f-c968-4b09-99cb-a8178e2f1546	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-20 00:00:00	2024-10-20 00:00:00	2024-10-20 00:00:00	SOMISETTI MAHALAKSHMI	WDH2304060247	\N	under_warranty	\N	748	\N	\N	\N
a897a3ac-b244-48ab-8971-7952ee4f3b4f	005fa2e0-902e-4542-839f-04b73122e840	440	19d35d9e-d882-44b3-b679-4ae368b393bb	62b0608f-c968-4b09-99cb-a8178e2f1546	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-09-12 00:00:00	2024-09-12 00:00:00	2024-09-12 00:00:00	SOMMISETTI MAHALAKSHMI	WDH2304060247	\N	under_warranty	\N	520	\N	\N	\N
a7f242f2-d7ce-4fb7-9435-cb841aacfc13	005fa2e0-902e-4542-839f-04b73122e840	620	0e63d1b3-bfdd-453e-b50f-4c226acf7807	b420cf1c-c3f7-4ef2-983e-6eb64d7c88d2	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-28 00:00:00	2024-11-28 00:00:00	2024-11-28 00:00:00	SRI ANJANEYAM CHC	WDH2205460032	\N	under_warranty	\N	725	\N	\N	\N
29b05d65-80c4-4679-99b1-074dcbeb409c	005fa2e0-902e-4542-839f-04b73122e840	424	e3b418ba-435a-4f84-b6d0-e1a8f733e852	b420cf1c-c3f7-4ef2-983e-6eb64d7c88d2	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-20 00:00:00	2024-10-20 00:00:00	2024-10-20 00:00:00	SRI ANJANEYAM CHC (VEERAMALA PARAMESWARAO)	WDH2205460032	\N	under_warranty	\N	653	\N	\N	\N
3ffb5b65-c545-402f-b2d6-39318fb08552	005fa2e0-902e-4542-839f-04b73122e840	519	68c25623-7ef8-4813-9023-2356433cc168	b0b35799-a543-4a8c-aa52-155bd30769aa	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-29 00:00:00	2024-10-29 00:00:00	2024-10-29 00:00:00	SRI HARI	WDH2401360061	\N	under_warranty	\N	401	\N	\N	\N
4fed10c8-865c-4359-be1e-53c59b459f92	005fa2e0-902e-4542-839f-04b73122e840	558	3a4f434f-7ad4-4f11-bd3e-3c7d691be7fd	bbdf9f15-5669-4258-913d-6c817a83372c	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-06 00:00:00	2024-11-06 00:00:00	2024-11-06 00:00:00	SRI PAVANI CHC	WDH2200965086	\N	under_warranty	\N	1594	\N	\N	\N
e844f96f-3d3f-450f-af8e-5c55339943be	005fa2e0-902e-4542-839f-04b73122e840	474	9740bae1-bc7a-420b-aaaf-a6faef9c1348	b0b35799-a543-4a8c-aa52-155bd30769aa	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-09 00:00:00	2024-10-09 00:00:00	2024-10-09 00:00:00	SRIHARI	WDH2401360061	\N	under_warranty	\N	320	\N	\N	\N
72ff63f8-6c52-457d-8102-8c9d2a3e960f	005fa2e0-902e-4542-839f-04b73122e840	670	b6b047be-690d-4dc4-a769-43b8ed719778	af148779-c3d3-4c81-a4a8-f8c0afae1986	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-29 00:00:00	2024-11-29 00:00:00	2024-11-29 00:00:00	TETALI SUBBI REDDY	WDH2402760269	\N	under_warranty	\N	393	\N	\N	\N
99479fd7-1815-483a-9bcd-6da74a32511f	005fa2e0-902e-4542-839f-04b73122e840	639	03122504-0a13-4956-aebd-48fb49584347	9c84a255-2abe-438b-8164-bf6aaebf523e	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-22 00:00:00	2024-11-22 00:00:00	2024-11-22 00:00:00	THANINKI LAXMAN SURRENDRA	WDH2403360159	\N	under_warranty	\N	153	\N	\N	\N
cf22771d-c981-41f7-aff0-eee35953b1ef	005fa2e0-902e-4542-839f-04b73122e840	607	467070de-6ec7-4675-aa02-a701ac2fdfe7	2578a8b2-de0f-44c3-a21f-e6519fa579b4	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-16 00:00:00	2024-11-16 00:00:00	2024-11-16 00:00:00	THOTA SRINIVAS	WDH2402760267	\N	under_warranty	\N	306	\N	\N	\N
415a2fae-5ef3-404b-8a60-72f63fec24f6	005fa2e0-902e-4542-839f-04b73122e840	614	40287be8-f8ad-4733-b3bc-39baaca066ca	3f213ac6-899a-411d-af58-71d36ef8da2d	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-18 00:00:00	2024-11-18 00:00:00	2024-11-18 00:00:00	VADLAMUDI UMADEVI	WDH2403360106	\N	under_warranty	\N	454	\N	\N	\N
c94d615f-9c47-4919-b8a7-9215bf6aa90a	005fa2e0-902e-4542-839f-04b73122e840	662	40287be8-f8ad-4733-b3bc-39baaca066ca	3f213ac6-899a-411d-af58-71d36ef8da2d	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-27 00:00:00	2024-11-27 00:00:00	2024-11-27 00:00:00	VADLAMUDI UMADEVI	WDH2403360106	\N	under_warranty	\N	454	\N	\N	\N
46836c57-4c5f-429b-98fe-47164cf03862	005fa2e0-902e-4542-839f-04b73122e840	663	4a9637d3-65b7-43cb-8b8c-5d8b3e9272e2	60de8fe8-49dc-4c4a-b197-8c56f7ee6fae	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-28 00:00:00	2024-11-28 00:00:00	2024-11-28 00:00:00	VADLAMUDI YEDUKONDALU(SR SGROS)	WDH2303360634	\N	under_warranty	\N	790	\N	\N	\N
c01ef304-803b-427c-b596-b9c596cc8937	005fa2e0-902e-4542-839f-04b73122e840	653	4a9637d3-65b7-43cb-8b8c-5d8b3e9272e2	4b8434f7-cedf-4274-b9c9-0ecbceda63de	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-26 00:00:00	2024-11-26 00:00:00	2024-11-26 00:00:00	VADLAMUDI YEDUKONDALU(SR SGROS)	WDH2401360169	\N	under_warranty	\N	52	\N	\N	\N
3df57466-729a-49d2-98af-590783ee6e26	005fa2e0-902e-4542-839f-04b73122e840	503	667fd9e0-4506-47de-8059-e44524ebc231	e2acb075-35a3-49f9-bd31-012d8d79fc1a	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-23 00:00:00	2024-10-23 00:00:00	2024-10-23 00:00:00	VANAPALLI GANAPATHI	WDH2404560261	\N	under_warranty	\N	68	\N	\N	\N
df64c07a-e5ac-43f9-ad71-a944b68af391	005fa2e0-902e-4542-839f-04b73122e840	514	9c8a35b9-9472-4f44-909c-02b4f2c34d31	e2acb075-35a3-49f9-bd31-012d8d79fc1a	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-28 00:00:00	2024-10-28 00:00:00	2024-10-28 00:00:00	VANAPALLI GANAPATHY	WDH2404560261	\N	under_warranty	\N	101	\N	\N	\N
55a0591b-30c0-44d6-b401-d09289ee6e05	005fa2e0-902e-4542-839f-04b73122e840	452	1da51341-d0f5-4860-afb9-1d1e4c8c8657	f36a62e0-13eb-4f6e-a05d-10d5805d0eb0	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-09-25 00:00:00	2024-09-25 00:00:00	2024-09-25 00:00:00	VANDANI PRASAD	WDH2303360678	\N	under_warranty	\N	722	\N	\N	\N
591ce8cd-a3a5-4408-a5d1-c78f7edcdf66	005fa2e0-902e-4542-839f-04b73122e840	449	f238d869-9b4a-4c5e-a0c6-db181e89271f	ef215684-c652-42d3-9860-04a4039a9241	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-09-21 00:00:00	2024-09-21 00:00:00	2024-09-21 00:00:00	VARRI JANARDHAN RAO 	WDH2303360607	\N	under_warranty	\N	454	\N	\N	\N
f90f94a0-54dd-450f-95db-9582937a492d	005fa2e0-902e-4542-839f-04b73122e840	510	f238d869-9b4a-4c5e-a0c6-db181e89271f	ef215684-c652-42d3-9860-04a4039a9241	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-25 00:00:00	2024-10-25 00:00:00	2024-10-25 00:00:00	VARRI JANARDHAN RAO	WDH2303360607	\N	under_warranty	\N	569	\N	\N	\N
135c337d-d0ff-488f-afe2-1de4eccb5b9e	005fa2e0-902e-4542-839f-04b73122e840	524	f238d869-9b4a-4c5e-a0c6-db181e89271f	ef215684-c652-42d3-9860-04a4039a9241	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-31 00:00:00	2024-10-31 00:00:00	2024-10-31 00:00:00	VARRI JANARDHAN RAO	WDH2303360607	\N	under_warranty	\N	623	\N	\N	\N
469f977f-20ac-4595-bca7-c25b9be684cf	005fa2e0-902e-4542-839f-04b73122e840	555	f238d869-9b4a-4c5e-a0c6-db181e89271f	ef215684-c652-42d3-9860-04a4039a9241	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-05 00:00:00	2024-11-05 00:00:00	2024-11-05 00:00:00	VARRI JANARDHAN RAO	WDH2303360607	\N	under_warranty	\N	660	\N	\N	\N
4722735a-7ea0-41c5-92b9-035bd3644740	005fa2e0-902e-4542-839f-04b73122e840	601	f238d869-9b4a-4c5e-a0c6-db181e89271f	ef215684-c652-42d3-9860-04a4039a9241	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-15 00:00:00	2024-11-15 00:00:00	2024-11-15 00:00:00	VARRI JANARDHAN RAO	WDH2303360607	\N	under_warranty	\N	753	\N	\N	\N
b2cb5878-8b19-423f-8335-9d4cc7b9730e	005fa2e0-902e-4542-839f-04b73122e840	683	a51e5ac2-1f31-49e3-bdcd-18142cee55da	43e07e30-aaf1-477b-a92a-14319a5ccc17	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-12-02 00:00:00	2024-12-02 00:00:00	2024-12-02 00:00:00	VEERAGANDHAPU SATHISH	WDH2401360496	\N	under_warranty	\N	481	\N	\N	\N
932619fb-4c6f-4eb8-8fdd-c922ff214e6d	005fa2e0-902e-4542-839f-04b73122e840	420	dca19ba2-b165-4cbd-b475-791d6d8ba698	17eefda7-1720-457e-be4c-c4ea05eb2b44	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-06-12 00:00:00	2024-06-12 00:00:00	2024-06-12 00:00:00	VEERAMALA SRINIVAS	GM2101265075	\N	under_warranty	\N	0	\N	\N	\N
a27dab26-e85b-4619-ad67-26db1669943e	005fa2e0-902e-4542-839f-04b73122e840	509	28574d8d-a517-4937-a56b-790cdb73fd62	398a5e0e-f4dd-4577-bf5c-9cf6ae2d2d37	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-25 00:00:00	2024-10-25 00:00:00	2024-10-25 00:00:00	VENDRA PEDDI RAJU	WDH2404560228	\N	under_warranty	\N	14	\N	\N	\N
71509c3d-5835-4994-ac3f-41acb11e8ede	005fa2e0-902e-4542-839f-04b73122e840	667	310346d9-d3d8-4bd0-8ea8-1f3c30a8c3dc	bc237a06-3773-4428-aaf9-9c026370aaa2	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-28 00:00:00	2024-11-28 00:00:00	2024-11-28 00:00:00	VENKATA SATISH (SR AGROS)	WDH2403360783	\N	under_warranty	\N	144	\N	\N	\N
11cd3745-df11-4c90-9e51-0dbe271c13e2	005fa2e0-902e-4542-839f-04b73122e840	656	fb5944c7-fa84-4b59-85e6-194c0f041736	e713940e-5e7f-4665-8690-68635f66d5cd	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-27 00:00:00	2024-11-27 00:00:00	2024-11-27 00:00:00	VERAMALLU DHANALAKSHMI	WDH2404560297	\N	under_warranty	\N	184	\N	\N	\N
bbe3235d-a366-4901-9d67-c7f0f2e456a9	005fa2e0-902e-4542-839f-04b73122e840	563	2f8992fe-f93e-4e05-8245-c6b9717b70e0	04cfa704-3af2-4358-867e-2ff7ee385628	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-07 00:00:00	2024-11-07 00:00:00	2024-11-07 00:00:00	Y.V.V.SATYANARAYANA	WDH2401360201	\N	under_warranty	\N	689	\N	\N	\N
c0272604-568a-4e22-a82a-cdaf16067bef	005fa2e0-902e-4542-839f-04b73122e840	517	6b191721-e01e-4eb0-8bc3-a9f23f105d58	58c6c2e2-8f25-46d8-9e75-3a166dc1b290	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-10-28 00:00:00	2024-10-28 00:00:00	2024-10-28 00:00:00	YARRAMSETI CHAKRAPANI	WDH2303360280	\N	under_warranty	\N	666	\N	\N	\N
841b0dd7-1b47-4e1c-922a-ba3482e1e502	005fa2e0-902e-4542-839f-04b73122e840	421	a680133b-3d40-4f9a-864a-9063df5ad1e4	58c6c2e2-8f25-46d8-9e75-3a166dc1b290	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-06-13 00:00:00	2024-06-13 00:00:00	2024-06-13 00:00:00	YARRAMSETTI CHAKRAPHANI	WDH2303360280	\N	under_warranty	\N	721	\N	\N	\N
b2ab955c-73a3-40eb-90ea-1554e967b045	005fa2e0-902e-4542-839f-04b73122e840	629	9396e1b9-2bae-424f-9370-4598f2834359	abdc8a0d-e823-48a7-83e9-5ad93f100482	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	\N	2024-11-20 00:00:00	2024-11-20 00:00:00	2024-11-20 00:00:00	YERUBANDI SATISH	WDH2404560235	\N	under_warranty	\N	110	\N	\N	\N
d78ac36d-5794-436a-8a03-ec284416b58b	005fa2e0-902e-4542-839f-04b73122e840	SR-1753890508226-23CD	9396e1b9-2bae-424f-9370-4598f2834359	abdc8a0d-e823-48a7-83e9-5ad93f100482	other	completed	normal	testttttttttttttttttttttttttttttttttttttttt	rajahmundry	_stikAVVcgqBuvHSxaZBF	2025-07-31 04:18:03.914	2025-07-30 15:48:28.515612	2025-07-30 15:48:28.515612	YERUBANDI SATISH	WDH2404560235	2222222222	expired	\N	400	\N	\N	\N
687456b9-2cfd-47f1-baa8-24f46717fb84	005fa2e0-902e-4542-839f-04b73122e840	SR-1753936549464-3ZEP	4869b7a5-de1c-4307-9849-b170624e1579	35e2d8b3-9227-4ca1-9049-e65a11344736	other	completed	normal	vehicle is not starting	Rajahmundry	emkFpZGiCfkC33gW6PnyV	2025-07-31 04:39:14.297	2025-07-31 04:35:49.797721	2025-07-31 04:35:49.797721	AINALA MUNESWARAO	WDH2302460010	2222222222	expired	\N	500	\N	\N	\N
de43563a-f029-45e6-8ed7-ba744bbb9ffe	005fa2e0-902e-4542-839f-04b73122e840	SR-1753941210509-GX3L	93c7e9ff-40c2-45c6-bf1d-d36bc12c86d6	6553ef0d-bb45-4a7e-a6ce-971ff4682630	oil_change	pending	normal	Test for submitting the isue.	tanuku	\N	\N	2025-07-31 05:53:30.828435	2025-07-31 05:53:30.828435	ADAPA RAMESH	WDH2303360211	5555555555	expired	\N	500	\N	\N	\N
fdd00fb6-5dc5-470b-920b-6734f820651b	005fa2e0-902e-4542-839f-04b73122e840	:456	c705d2aa-bbbc-4f46-b5b2-3f58ee8580fb	d528bfa8-87a5-42ae-82f5-d5e73dd362f7	warranty_claim	completed	high	Warranty parts replacement service	Customer Location	6VFV5lqrebETiHNzF3MG3	2025-07-31 08:15:58.623	2024-09-28 00:00:00	2024-09-28 00:00:00	ANAMREDY VENKAT	WDH2403360088	\N	under_warranty	\N	87	\N	\N	\N
\.


--
-- Data for Name: technician_logs; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.technician_logs (id, tenant_id, service_request_id, technician_id, time_spent, work_description, parts_used, created_at) FROM stdin;
57831998-4fae-44e8-9ff1-16adafd9c6fe	005fa2e0-902e-4542-839f-04b73122e840	b4d6b0c2-4035-4e6b-b7e3-20a74bc0f95f	iJotDyCZ2DdDPDH7vEWg4	150	Completed engine repair and testing	\N	2025-07-31 04:28:10.764641
5237f37c-7b1b-4ee0-8401-0ce35b39ff23	005fa2e0-902e-4542-839f-04b73122e840	687456b9-2cfd-47f1-baa8-24f46717fb84	emkFpZGiCfkC33gW6PnyV	480	Changed oil filters\ntested\ntested\ntested\ntested\ntested\ntested\nChanged oil filters\ntested\ntested\ntested\ntested\ntested\ntested	\N	2025-07-31 04:39:11.987305
3b7ed0da-08f8-463b-ae18-5395349ed9ef	005fa2e0-902e-4542-839f-04b73122e840	fdd00fb6-5dc5-470b-920b-6734f820651b	6VFV5lqrebETiHNzF3MG3	270	Changed engineoil\ntracks changed	\N	2025-07-31 08:15:55.890524
c8f399bb-43b7-4ff6-864c-e4af51d43200	005fa2e0-902e-4542-839f-04b73122e840	fdd00fb6-5dc5-470b-920b-6734f820651b	6VFV5lqrebETiHNzF3MG3	600	Repaired chain\nengine repair	\N	2025-07-31 08:43:19.857068
\.


--
-- Data for Name: tenants; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.tenants (id, name, domain, logo, contact_email, contact_phone, address, is_active, created_at, updated_at) FROM stdin;
005fa2e0-902e-4542-839f-04b73122e840	Adwita Agros	adwita-agros.com	\N	info@adwita-agros.com	+91 98765 43210	123 Agricultural District, Maharashtra, India	t	2025-07-30 06:58:17.167384	2025-07-30 06:58:17.167384
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.users (id, tenant_id, username, email, password, role, full_name, phone, is_active, created_at, updated_at) FROM stdin;
12399c44-5ff2-4aed-8e3e-0a92c148f50c	005fa2e0-902e-4542-839f-04b73122e840	prakashchelluri	prakashchelluri@gmail.com	$2b$10$4/WhlxscW4TNfDx92ME6Gu/EIzD/aVzAYKJ.oovkIzvo8vinFIvWe	admin	Prakash Chelluri	+919966881999	t	2025-07-30 09:03:53.282577	2025-07-30 09:03:53.282577
aafa4c2c-71f7-45ab-ad6f-4b7544151b11	005fa2e0-902e-4542-839f-04b73122e840	supervisor1	supervisor@adwita-agros.com	$2b$10$7kujyTVzZyWqvuBPvXUAAu8hvTw/JP3YOM8Av1eNaE3nVcYsbJkGG	supervisor	Field Supervisor	+91 98765 43215	t	2025-07-30 06:58:17.323093	2025-07-30 06:58:17.323093
e175c632-c377-4c1c-91ad-d29b8e5a297e	005fa2e0-902e-4542-839f-04b73122e840	warehouse1	warehouse@adwita-agros.com	$2b$10$1QCZwENxwnxP01tL9tnaaOjNM8eltquheZj3QYbKnuXM.UNoNb0ES	manufacturer_warehouse	Warehouse Manager	+91 98765 43214	t	2025-07-30 06:58:17.323093	2025-07-30 06:58:17.323093
3c77540d-16bb-4c83-8e25-bf9b0cf4f569	005fa2e0-902e-4542-839f-04b73122e840	manufacturer1	manufacturer@adwita-agros.com	$2b$10$R8P8NAd90xstMkNUzJUsiePTD9/kPRJLWncfPJUM00ox8q.QzWXlS	manufacturer	Manufacturer Representative	+91 98765 43213	t	2025-07-30 06:58:17.323093	2025-07-30 06:58:17.323093
0bd402b4-eaee-4898-9136-d069c311ca9a	005fa2e0-902e-4542-839f-04b73122e840	tech1	technician@adwita-agros.com	$2b$10$34I3SZiatijX5ChrDyKcQuycFgwWgejFRD2HIqazmaIgmjN.I0n8e	technician	Field Technician	+91 98765 43212	t	2025-07-30 06:58:17.323093	2025-07-30 06:58:17.323093
1765899f-f5f8-480f-a083-5fd46096a5e6	005fa2e0-902e-4542-839f-04b73122e840	admin	admin@adwita-agros.com	$2b$10$fZErfxntRc/VhmJvxUzR0.K57qFNJZUlE0zsnzD8gF.S9y8QJfKq6	admin	System Administrator	+91 98765 43210	t	2025-07-30 06:58:17.323093	2025-07-30 06:58:17.323093
iJotDyCZ2DdDPDH7vEWg4	005fa2e0-902e-4542-839f-04b73122e840	pushpa_tech	pushpa@company.com	$2b$10$777mOL/JKjGCrnsjnH1O2uKHAqr1FpAijmH/O/sJxcE6YU24nS3sm	technician	Pushpa	+912810367709	t	2025-07-31 03:46:29.12	2025-07-31 03:46:29.12
ZgF-uECKG7Ms_kIJZjLFh	005fa2e0-902e-4542-839f-04b73122e840	mani_tech	mani@company.com	$2b$10$dITZng3G4W//IfxJX/W3A.k3Jo0kp7uXS3qqlqdvVAfI1d6gQ7ew.	technician	Mani	+913422484653	t	2025-07-31 03:46:29.616	2025-07-31 03:46:29.616
xtiEXIYi7idxoTQAvK6IL	005fa2e0-902e-4542-839f-04b73122e840	venky_tech	venky@company.com	$2b$10$OzRYPpTfQNqmdIOgzXkVqehX5JLPGUyQklQuLwqT.T/itPeI4F98q	technician	Venky	+918377401571	t	2025-07-31 03:46:30.08	2025-07-31 03:46:30.08
BZKblJaw6K4YHejV1BME1	005fa2e0-902e-4542-839f-04b73122e840	mahesh_tech	mahesh@company.com	$2b$10$zENiD7GcxhCgrBLBsLUWZ.p4MFL15CmhgzVHt183yzTCfLokM4mom	technician	Mahesh	+913108781354	t	2025-07-31 03:46:30.564	2025-07-31 03:46:30.564
OCPPZV3-m-cKxj2Ipiqxw	005fa2e0-902e-4542-839f-04b73122e840	santosh_tech	santosh@company.com	$2b$10$hhVyQMT/BzjvOH6fxRHMBe6/8/UT2cQj0eBk6QQ4kU4meVlxeXGLS	technician	Santosh	+914613451117	t	2025-07-31 03:46:31.054	2025-07-31 03:46:31.054
6VFV5lqrebETiHNzF3MG3	005fa2e0-902e-4542-839f-04b73122e840	phani_tech	phani@company.com	$2b$10$8RMooZmCqb2qkCUka5cu7uOL.3TnlPC5wVpikOkFnbU.2M5uE7INy	technician	Phani	+912169147536	t	2025-07-31 03:46:31.53	2025-07-31 03:46:31.53
emkFpZGiCfkC33gW6PnyV	005fa2e0-902e-4542-839f-04b73122e840	raju_tech	raju@company.com	$2b$10$j4jNk.Zm35IiKP.6trpzL.YA4bJLCkeg1up4UFlb2SPgNtFmEl1Je	technician	Raju	+915183883632	t	2025-07-31 03:46:32.004	2025-07-31 03:46:32.004
KTZ-M4U4CjGSA7L2kLleG	005fa2e0-902e-4542-839f-04b73122e840	chitti_babu_tech	chitti.babu@company.com	$2b$10$st3FW63MnQNB9AW6tl4MoOxhvf/i1aUK3hkjBt3V6OSZ0blOp7lua	technician	Chitti Babu	+918034147449	t	2025-07-31 03:46:32.479	2025-07-31 03:46:32.479
_stikAVVcgqBuvHSxaZBF	005fa2e0-902e-4542-839f-04b73122e840	laxman_rao_tech	laxman.rao@company.com	$2b$10$0bYvniHFy40uLYkyzUXTneDTE9PTT0tiDHyUPRdtXa0or28rswqqK	technician	Laxman Rao	+917412449399	t	2025-07-31 03:46:32.952	2025-07-31 03:46:32.952
2VsHBLUGn6YxZFYelst_0	005fa2e0-902e-4542-839f-04b73122e840	mani_(welder)_tech	mani.(welder)@company.com	$2b$10$H3IJe7KokzZcKY0uBQm2gOndcBjSX2LlW1zXbZ94G6fIy/BgdAc62	technician	Mani (Welder)	+916538743259	t	2025-07-31 03:46:33.426	2025-07-31 03:46:33.426
\.


--
-- Data for Name: vehicles; Type: TABLE DATA; Schema: public; Owner: neondb_owner
--

COPY public.vehicles (id, tenant_id, customer_id, chassis_number, model, year_of_purchase, created_at, updated_at, warranty_end_date, purchase_date, warranty_months, engine_number, hp, battery_number, last_service_date) FROM stdin;
17eefda7-1720-457e-be4c-c4ea05eb2b44	005fa2e0-902e-4542-839f-04b73122e840	dca19ba2-b165-4cbd-b475-791d6d8ba698	GM2101265075	Yang Tractor (S21022459)	2023	2025-07-30 15:08:49.619081	2025-07-30 15:08:49.619084	2025-06-12 00:00:00	2023-06-13	24	\N	\N	\N	\N
e6e36dc1-695f-4eec-ba31-d2363cf1df53	005fa2e0-902e-4542-839f-04b73122e840	7f6f2419-5862-4330-81fd-d07409e93b17	WDH2200360405	Yang Tractor (C13600304A)	2023	2025-07-30 15:08:49.676217	2025-07-30 15:08:49.676221	2025-09-18 00:00:00	2023-09-19	24	\N	\N	\N	\N
f8a9de83-36bb-4146-aeb1-6753f7ab3d34	005fa2e0-902e-4542-839f-04b73122e840	398b2cc8-34ee-4cf8-ab87-10e5c98dcd98	WDH2200965027	Yang Tractor (S22009155)	2023	2025-07-30 15:08:49.733134	2025-07-30 15:08:49.733137	2025-12-13 00:00:00	2023-12-14	24	\N	\N	\N	\N
bbdf9f15-5669-4258-913d-6c817a83372c	005fa2e0-902e-4542-839f-04b73122e840	3a4f434f-7ad4-4f11-bd3e-3c7d691be7fd	WDH2200965086	Yang Tractor (S22010277)	2023	2025-07-30 15:08:49.790246	2025-07-30 15:08:49.790249	2025-11-06 00:00:00	2023-11-07	24	\N	\N	\N	\N
b420cf1c-c3f7-4ef2-983e-6eb64d7c88d2	005fa2e0-902e-4542-839f-04b73122e840	e3b418ba-435a-4f84-b6d0-e1a8f733e852	WDH2205460032	Yang Tractor (C23504190A)	2023	2025-07-30 15:08:49.84737	2025-07-30 15:08:49.847373	2025-10-20 00:00:00	2023-10-21	24	\N	\N	\N	\N
35e2d8b3-9227-4ca1-9049-e65a11344736	005fa2e0-902e-4542-839f-04b73122e840	4869b7a5-de1c-4307-9849-b170624e1579	WDH2302460010	Yang Tractor (C32705327A)	2023	2025-07-30 15:08:49.904238	2025-07-30 15:08:49.904242	2025-06-17 00:00:00	2023-06-18	24	\N	\N	\N	\N
76d3f8ea-fd3c-4f3d-b0f4-97fa7b9e3870	005fa2e0-902e-4542-839f-04b73122e840	22f8c253-6f8d-4b85-be74-55d9aeadba15	WDH2303360032	Yang Tractor (C32902099A)	2023	2025-07-30 15:08:49.961218	2025-07-30 15:08:49.961222	2025-09-19 00:00:00	2023-09-20	24	\N	\N	\N	\N
8449b17e-1ecb-409f-b4d6-e355ab333469	005fa2e0-902e-4542-839f-04b73122e840	c5ea3337-d692-49c4-8f86-54c95eafc3bb	WDH2303360067	Yang Tractor (C32902067A)	2023	2025-07-30 15:08:50.018332	2025-07-30 15:08:50.018336	2025-10-02 00:00:00	2023-10-03	24	\N	\N	\N	\N
a6c7c8b1-8319-490a-b15e-a27763475cfc	005fa2e0-902e-4542-839f-04b73122e840	5fb15b36-eef7-4393-80ea-a52e3d35dad8	WDH2303360093	Yang Tractor (C32902116A)	2023	2025-07-30 15:08:50.075282	2025-07-30 15:08:50.075287	2025-09-14 00:00:00	2023-09-15	24	\N	\N	\N	\N
d166384e-799a-419e-bffe-360cb4205b6c	005fa2e0-902e-4542-839f-04b73122e840	11345c6d-b38a-433d-a6c9-d21eb6a4d698	WDH230336010	Yang Tractor (C32901652A)	2023	2025-07-30 15:08:50.132276	2025-07-30 15:08:50.13228	2025-10-16 00:00:00	2023-10-17	24	\N	\N	\N	\N
50b61a15-ec88-4dbc-ac85-e0cc69d36c92	005fa2e0-902e-4542-839f-04b73122e840	c66e4261-e37e-42ae-8242-3db774ed39f0	WDH2303360108	Yang Tractor (C32901667A)	2023	2025-07-30 15:08:50.189314	2025-07-30 15:08:50.189318	2025-11-20 00:00:00	2023-11-21	24	\N	\N	\N	\N
28f5beeb-656c-4676-8fd4-85624a8c7a88	005fa2e0-902e-4542-839f-04b73122e840	c2a0a349-6244-4db3-87fe-3dd67e861a3b	WDH2303360122	Yang Tractor (C32901788A)	2023	2025-07-30 15:08:50.246364	2025-07-30 15:08:50.246368	2025-10-21 00:00:00	2023-10-22	24	\N	\N	\N	\N
3210fe08-ee6d-43bd-81b0-c75145648939	005fa2e0-902e-4542-839f-04b73122e840	7d62d3c3-2730-406c-a239-271089c1f99e	WDH2303360133	Yang Tractor (C32902084A)	2023	2025-07-30 15:08:50.303292	2025-07-30 15:08:50.303295	2025-11-04 00:00:00	2023-11-05	24	\N	\N	\N	\N
10bf0e31-e64e-4731-a4b9-061c072b4682	005fa2e0-902e-4542-839f-04b73122e840	ef7c889f-804d-470e-b7bc-a530cffabb75	WDH2303360145	Yang Tractor (C32902100A)	2023	2025-07-30 15:08:50.360195	2025-07-30 15:08:50.360198	2025-10-04 00:00:00	2023-10-05	24	\N	\N	\N	\N
1a73931e-36b8-4551-9b95-185edefe7936	005fa2e0-902e-4542-839f-04b73122e840	84a566f0-a98d-45f2-9b31-0344a47d3536	WDH2303360185	Yang Tractor (C32901693A)	2023	2025-07-30 15:08:50.416914	2025-07-30 15:08:50.416918	2025-09-24 00:00:00	2023-09-25	24	\N	\N	\N	\N
858b2139-b16b-4f33-b34f-71c3b8c000bd	005fa2e0-902e-4542-839f-04b73122e840	04282e11-d93f-40a9-a06d-2afd5ae54ca2	WDH2303360192	Yang Tractor (C32901599A)	2023	2025-07-30 15:08:50.474119	2025-07-30 15:08:50.474122	2025-09-02 00:00:00	2023-09-03	24	\N	\N	\N	\N
b5982e60-9887-469f-a1f7-9873c3810ebc	005fa2e0-902e-4542-839f-04b73122e840	6b94afb5-a149-410d-ba34-28b82aed54a7	WDH2303360208	Yang Tractor (C32901609A)	2023	2025-07-30 15:08:50.531132	2025-07-30 15:08:50.531135	2025-10-08 00:00:00	2023-10-09	24	\N	\N	\N	\N
6553ef0d-bb45-4a7e-a6ce-971ff4682630	005fa2e0-902e-4542-839f-04b73122e840	93c7e9ff-40c2-45c6-bf1d-d36bc12c86d6	WDH2303360211	Yang Tractor (C32901654A)	2023	2025-07-30 15:08:50.588211	2025-07-30 15:08:50.588215	2025-09-24 00:00:00	2023-09-25	24	\N	\N	\N	\N
3dcbd39b-436b-43a9-85d0-e25d65581947	005fa2e0-902e-4542-839f-04b73122e840	6abd6200-6132-4694-8667-eed6f95a0bb7	WDH2303360224	Yang Tractor (C32901657A)	2023	2025-07-30 15:08:50.645578	2025-07-30 15:08:50.645581	2025-08-27 00:00:00	2023-08-28	24	\N	\N	\N	\N
3e56c0c3-236a-4c00-94d4-625d1366fef6	005fa2e0-902e-4542-839f-04b73122e840	b38ae7bc-2348-42ea-9d93-fa3d141ea3f5	WDH2303360242	Yang Tractor (C32901583A)	2023	2025-07-30 15:08:50.702572	2025-07-30 15:08:50.702576	2025-09-29 00:00:00	2023-09-30	24	\N	\N	\N	\N
58c6c2e2-8f25-46d8-9e75-3a166dc1b290	005fa2e0-902e-4542-839f-04b73122e840	a680133b-3d40-4f9a-864a-9063df5ad1e4	WDH2303360280	Yang Tractor (C32901590A)	2023	2025-07-30 15:08:50.759799	2025-07-30 15:08:50.759803	2025-06-13 00:00:00	2023-06-14	24	\N	\N	\N	\N
ad317a14-2c0d-40b6-b14a-9b502ed658ac	005fa2e0-902e-4542-839f-04b73122e840	57d2a339-9ebf-4152-a220-f54b595b67da	WDH2303360298	Yang Tractor (C32901694A)	2023	2025-07-30 15:08:50.82539	2025-07-30 15:08:50.825394	2025-09-23 00:00:00	2023-09-24	24	\N	\N	\N	\N
5431cc6e-7a05-47a3-b24d-1a5b4a7a1c3b	005fa2e0-902e-4542-839f-04b73122e840	d7d6a07f-ad5d-4a85-8a6a-7f509fa33126	WDH2303360310	Yang Tractor (C32901840A)	2023	2025-07-30 15:08:50.88339	2025-07-30 15:08:50.883394	2025-10-26 00:00:00	2023-10-27	24	\N	\N	\N	\N
ef215684-c652-42d3-9860-04a4039a9241	005fa2e0-902e-4542-839f-04b73122e840	f238d869-9b4a-4c5e-a0c6-db181e89271f	WDH2303360607	Yang Tractor (C32806216A)	2023	2025-07-30 15:08:50.940809	2025-07-30 15:08:50.940813	2025-09-21 00:00:00	2023-09-22	24	\N	\N	\N	\N
ce4dd50f-089f-4443-bc62-8f899fcd0166	005fa2e0-902e-4542-839f-04b73122e840	7c762c86-bfd0-4799-85fa-b13cfa2e4164	WDH2303360612	Yang Tractor (C32806197A)	2023	2025-07-30 15:08:50.998045	2025-07-30 15:08:50.998049	2025-09-04 00:00:00	2023-09-05	24	\N	\N	\N	\N
ba826923-51a9-4f36-92c4-55d45f2e6bcf	005fa2e0-902e-4542-839f-04b73122e840	7272b501-e149-4952-a356-80810d920c76	WDH2303360621	Yang Tractor (C32806185A)	2023	2025-07-30 15:08:51.055381	2025-07-30 15:08:51.055386	2025-09-10 00:00:00	2023-09-11	24	\N	\N	\N	\N
60de8fe8-49dc-4c4a-b197-8c56f7ee6fae	005fa2e0-902e-4542-839f-04b73122e840	4a9637d3-65b7-43cb-8b8c-5d8b3e9272e2	WDH2303360634	Yang Tractor (C32806169A)	2023	2025-07-30 15:08:51.112645	2025-07-30 15:08:51.112649	2025-11-28 00:00:00	2023-11-29	24	\N	\N	\N	\N
a7e5d530-65de-46d2-987e-cc3147246ee6	005fa2e0-902e-4542-839f-04b73122e840	8c075030-1c9b-4135-99ff-1f112b5c0349	WDH2303360637	Yang Tractor (C32901097A)	2023	2025-07-30 15:08:51.17025	2025-07-30 15:08:51.170254	2025-08-24 00:00:00	2023-08-25	24	\N	\N	\N	\N
3254f4eb-8a8b-44af-840a-4ff6fc272be7	005fa2e0-902e-4542-839f-04b73122e840	5b296ca1-76f4-4600-9bbb-a534525dede3	WDH2303360639	Yang Tractor (C32806207A)	2023	2025-07-30 15:08:51.227241	2025-07-30 15:08:51.227245	2025-06-28 00:00:00	2023-06-29	24	\N	\N	\N	\N
bd897505-5065-437c-943a-d4acfbaa3808	005fa2e0-902e-4542-839f-04b73122e840	ad826e2a-bfd0-48de-a7c2-b51ad7a121a4	WDH2303360642	Yang Tractor (C32806198A)	2023	2025-07-30 15:08:51.285207	2025-07-30 15:08:51.285211	2025-09-27 00:00:00	2023-09-28	24	\N	\N	\N	\N
626eddf2-9874-45a9-8ec0-750db1348a29	005fa2e0-902e-4542-839f-04b73122e840	30f4065c-b0e7-4395-b799-a2388b0a758c	WDH2303360659	Yang Tractor (C32806177A)	2023	2025-07-30 15:08:51.342593	2025-07-30 15:08:51.342598	2025-09-17 00:00:00	2023-09-18	24	\N	\N	\N	\N
f36a62e0-13eb-4f6e-a05d-10d5805d0eb0	005fa2e0-902e-4542-839f-04b73122e840	1da51341-d0f5-4860-afb9-1d1e4c8c8657	WDH2303360678	Yang Tractor (C32901100A)	2023	2025-07-30 15:08:51.399867	2025-07-30 15:08:51.39987	2025-09-25 00:00:00	2023-09-26	24	\N	\N	\N	\N
d9386655-f042-4757-8b33-dba3651d86a8	005fa2e0-902e-4542-839f-04b73122e840	1324f693-98a6-4a92-acb0-0e65f1f8c7d4	WDH2303360700	Yang Tractor (C32806219A)	2023	2025-07-30 15:08:51.457208	2025-07-30 15:08:51.457212	2025-10-10 00:00:00	2023-10-11	24	\N	\N	\N	\N
62b0608f-c968-4b09-99cb-a8178e2f1546	005fa2e0-902e-4542-839f-04b73122e840	19d35d9e-d882-44b3-b679-4ae368b393bb	WDH2304060247	Yang Tractor (C3302353A)	2023	2025-07-30 15:08:51.514743	2025-07-30 15:08:51.514748	2025-09-12 00:00:00	2023-09-13	24	\N	\N	\N	\N
203aa275-4a64-4279-9d7d-f702047d43bb	005fa2e0-902e-4542-839f-04b73122e840	e17ab7b0-964d-4ca4-ab90-d335ab93aefd	WDH2304060487	Yang Tractor (DK4SFP00028)	2023	2025-07-30 15:08:51.571678	2025-07-30 15:08:51.571682	2025-07-11 00:00:00	2023-07-12	24	\N	\N	\N	\N
3f06180e-7d87-4e0d-b992-68cd05691264	005fa2e0-902e-4542-839f-04b73122e840	3e9d276f-eeb9-443b-b451-f7cfdf3f906b	WDH2304060489	Yang Tractor (Dk4SHP00006)	2023	2025-07-30 15:08:51.628815	2025-07-30 15:08:51.628819	2025-06-24 00:00:00	2023-06-25	24	\N	\N	\N	\N
4ecfb115-7083-445f-bc13-762dd154ade4	005fa2e0-902e-4542-839f-04b73122e840	764505f4-5571-4986-b67b-ced869f00ddf	WDH2305260224	Yang Tractor (C33402332A)	2023	2025-07-30 15:08:51.686069	2025-07-30 15:08:51.686072	2025-11-15 00:00:00	2023-11-16	24	\N	\N	\N	\N
54a5f761-5690-4124-b352-aa79f9c163d6	005fa2e0-902e-4542-839f-04b73122e840	24df1732-6f67-4135-95aa-3cafbe576350	WDH2305260245	Yang Tractor (C33403008A)	2023	2025-07-30 15:08:51.74361	2025-07-30 15:08:51.743614	2025-11-06 00:00:00	2023-11-07	24	\N	\N	\N	\N
9867b22c-673a-4d6e-a688-5b4864ade2f6	005fa2e0-902e-4542-839f-04b73122e840	ca02b5f6-bfe5-428a-94ca-f87ebd955a20	WDH2305260248	Yang Tractor (C33402777A)	2023	2025-07-30 15:08:51.800674	2025-07-30 15:08:51.800679	2025-10-07 00:00:00	2023-10-08	24	\N	\N	\N	\N
bbdd56e1-bd99-4993-85d0-eb73fee73e16	005fa2e0-902e-4542-839f-04b73122e840	7234d90a-0cd6-4d7f-8ecb-317735a8f27b	WDH2306630700	Yang Tractor (C32806219A)	2023	2025-07-30 15:08:51.857923	2025-07-30 15:08:51.857927	2025-09-21 00:00:00	2023-09-22	24	\N	\N	\N	\N
e2b11e56-16f5-4a8f-872a-6d9e306f0b89	005fa2e0-902e-4542-839f-04b73122e840	382fed8a-cd9e-4b33-beac-6eb441032184	WDH24013360410	Yang Tractor (C33604502A)	2023	2025-07-30 15:08:51.914976	2025-07-30 15:08:51.914979	2025-11-25 00:00:00	2023-11-26	24	\N	\N	\N	\N
583ff10d-ec0a-48be-9a83-00de913fb7d8	005fa2e0-902e-4542-839f-04b73122e840	3417ea9e-879b-48fb-a8a9-51ff76697b17	WDH2401360004	Yang Tractor (C33605013A)	2023	2025-07-30 15:08:51.972177	2025-07-30 15:08:51.97218	2025-11-25 00:00:00	2023-11-26	24	\N	\N	\N	\N
a0efef99-86dc-4110-b2af-3fa6494519a5	005fa2e0-902e-4542-839f-04b73122e840	76037e3d-ceb1-4fa7-94e5-35173de2f107	WDH2401360050	Yang Tractor (C3360469A)	2023	2025-07-30 15:08:52.029221	2025-07-30 15:08:52.029225	2025-10-22 00:00:00	2023-10-23	24	\N	\N	\N	\N
b0b35799-a543-4a8c-aa52-155bd30769aa	005fa2e0-902e-4542-839f-04b73122e840	9740bae1-bc7a-420b-aaaf-a6faef9c1348	WDH2401360061	Yang Tractor (C33604698A)	2023	2025-07-30 15:08:52.086211	2025-07-30 15:08:52.086214	2025-10-09 00:00:00	2023-10-10	24	\N	\N	\N	\N
07407342-18a9-45f0-84b1-f6adf9e57d65	005fa2e0-902e-4542-839f-04b73122e840	0718b8cc-6906-4b3c-807f-3133d6d24d34	WDH2401360099	Yang Tractor (C33607126A)	2023	2025-07-30 15:08:52.143233	2025-07-30 15:08:52.143237	2025-07-16 00:00:00	2023-07-17	24	\N	\N	\N	\N
4b8434f7-cedf-4274-b9c9-0ecbceda63de	005fa2e0-902e-4542-839f-04b73122e840	4a9637d3-65b7-43cb-8b8c-5d8b3e9272e2	WDH2401360169	Yang Tractor (C33604693A)	2023	2025-07-30 15:08:52.20067	2025-07-30 15:08:52.200674	2025-11-26 00:00:00	2023-11-27	24	\N	\N	\N	\N
04cfa704-3af2-4358-867e-2ff7ee385628	005fa2e0-902e-4542-839f-04b73122e840	2f8992fe-f93e-4e05-8245-c6b9717b70e0	WDH2401360201	Yang Tractor (C33606438A)	2023	2025-07-30 15:08:52.258757	2025-07-30 15:08:52.258761	2025-11-07 00:00:00	2023-11-08	24	\N	\N	\N	\N
4abb2169-d537-4acf-bd7b-3d3452c5170d	005fa2e0-902e-4542-839f-04b73122e840	9df23153-2940-4e91-ad63-177afc61fd2b	WDH2401360217	Yang Tractor (C33606457A)	2023	2025-07-30 15:08:52.316148	2025-07-30 15:08:52.316152	2025-11-19 00:00:00	2023-11-20	24	\N	\N	\N	\N
51617ee8-a3be-4132-a4fe-f66d22bbdb9a	005fa2e0-902e-4542-839f-04b73122e840	4da385c7-7416-459b-b863-924a92775f83	WDH2401360218	Yang Tractor (C33605062A)	2023	2025-07-30 15:08:52.374748	2025-07-30 15:08:52.374753	2025-09-04 00:00:00	2023-09-05	24	\N	\N	\N	\N
ef86a925-fc4a-466f-8413-4373b8bb0dc4	005fa2e0-902e-4542-839f-04b73122e840	157c1041-9b65-4884-a029-2ea2f1e25d06	WDH2401360303	Yang Tractor (C33605377A)	2023	2025-07-30 15:08:52.431816	2025-07-30 15:08:52.43182	2025-10-12 00:00:00	2023-10-13	24	\N	\N	\N	\N
988fb29c-091b-4a5b-94c1-f9e204d7e8de	005fa2e0-902e-4542-839f-04b73122e840	c1944cf4-00be-4837-a596-8cbc141aeb40	WDH2401360377	Yang Tractor (C33601396A)	2023	2025-07-30 15:08:52.500452	2025-07-30 15:08:52.500456	2025-11-07 00:00:00	2023-11-08	24	\N	\N	\N	\N
08b74252-674f-4033-b48d-2742583e50d3	005fa2e0-902e-4542-839f-04b73122e840	f7202f4e-6a13-4a08-9020-90da53353003	WDH2401360397	Yang Tractor (C33601401A)	2023	2025-07-30 15:08:52.557988	2025-07-30 15:08:52.557992	2025-10-05 00:00:00	2023-10-06	24	\N	\N	\N	\N
63563fff-4a93-4a30-bce8-dad7e15ccb45	005fa2e0-902e-4542-839f-04b73122e840	3514306f-b50f-4b0d-8f5a-5e0eb16b6caa	WDH2401360412	Yang Tractor (C33604479A)	2023	2025-07-30 15:08:52.615052	2025-07-30 15:08:52.615056	2025-11-11 00:00:00	2023-11-12	24	\N	\N	\N	\N
0d2fba44-4ef6-46a0-922f-7a7164dade79	005fa2e0-902e-4542-839f-04b73122e840	59da6913-7edb-4de8-8a0d-6fedcc069179	WDH2401360427	Yang Tractor (C33604488A)	2023	2025-07-30 15:08:52.672142	2025-07-30 15:08:52.672145	2025-11-27 00:00:00	2023-11-28	24	\N	\N	\N	\N
ee4c8157-8641-4321-9872-30b2570ff10a	005fa2e0-902e-4542-839f-04b73122e840	320203ac-97e8-4775-9d70-1f34d1d5f7a5	WDH2401360486	Yang Tractor (C42502519A)	2023	2025-07-30 15:08:52.729311	2025-07-30 15:08:52.729316	2025-08-07 00:00:00	2023-08-08	24	\N	\N	\N	\N
43e07e30-aaf1-477b-a92a-14319a5ccc17	005fa2e0-902e-4542-839f-04b73122e840	a51e5ac2-1f31-49e3-bdcd-18142cee55da	WDH2401360496	Yang Tractor (C42502525A)	2023	2025-07-30 15:08:52.786362	2025-07-30 15:08:52.786365	2025-12-02 00:00:00	2023-12-03	24	\N	\N	\N	\N
8a867505-58e4-4ebc-aa44-d3dca92a1772	005fa2e0-902e-4542-839f-04b73122e840	9ca6b013-2621-43aa-96bc-2c1cedd27783	WDH2401360499	Yang Tractor (C33604475A)	2023	2025-07-30 15:08:52.843271	2025-07-30 15:08:52.843276	2025-12-01 00:00:00	2023-12-02	24	\N	\N	\N	\N
fe86daa6-5047-479b-a32e-0e5f0a456771	005fa2e0-902e-4542-839f-04b73122e840	a1d4a7d7-321e-415b-b85b-4b3065d0cc7e	WDH24027602235	Yang Tractor (C42510058A)	2023	2025-07-30 15:08:52.900285	2025-07-30 15:08:52.900289	2025-11-22 00:00:00	2023-11-23	24	\N	\N	\N	\N
78501e09-4cb3-4d13-8fe7-6766aee12f10	005fa2e0-902e-4542-839f-04b73122e840	a1d4a7d7-321e-415b-b85b-4b3065d0cc7e	WDH2402760235	Yang Tractor (C42510058A)	2023	2025-07-30 15:08:52.958323	2025-07-30 15:08:52.958326	2025-12-02 00:00:00	2023-12-03	24	\N	\N	\N	\N
c90515b0-4d37-4701-aac8-e111bef533aa	005fa2e0-902e-4542-839f-04b73122e840	68d3043a-475e-4681-b8d4-a8ce5d5bede6	WDH2402760244	Yang Tractor (C42600368A)	2023	2025-07-30 15:08:53.015165	2025-07-30 15:08:53.01517	2025-11-27 00:00:00	2023-11-28	24	\N	\N	\N	\N
2ea726ca-8526-4497-a746-d8f05eb75543	005fa2e0-902e-4542-839f-04b73122e840	76037e3d-ceb1-4fa7-94e5-35173de2f107	WDH2402760254	Yang Tractor (C42600001A)	2023	2025-07-30 15:08:53.07272	2025-07-30 15:08:53.072724	2025-11-15 00:00:00	2023-11-16	24	\N	\N	\N	\N
a167d5ad-785b-4f24-a01e-98af88140ae5	005fa2e0-902e-4542-839f-04b73122e840	7d66b215-53f7-4563-bf85-d9bc74c8d739	WDH2402760266	Yang Tractor (C42510054A)	2023	2025-07-30 15:08:53.12976	2025-07-30 15:08:53.129763	2025-11-03 00:00:00	2023-11-04	24	\N	\N	\N	\N
2578a8b2-de0f-44c3-a21f-e6519fa579b4	005fa2e0-902e-4542-839f-04b73122e840	467070de-6ec7-4675-aa02-a701ac2fdfe7	WDH2402760267	Yang Tractor (C42510059A)	2023	2025-07-30 15:08:53.18679	2025-07-30 15:08:53.186793	2025-11-16 00:00:00	2023-11-17	24	\N	\N	\N	\N
af148779-c3d3-4c81-a4a8-f8c0afae1986	005fa2e0-902e-4542-839f-04b73122e840	b6b047be-690d-4dc4-a769-43b8ed719778	WDH2402760269	Yang Tractor (C42600870A)	2023	2025-07-30 15:08:53.245709	2025-07-30 15:08:53.245714	2025-11-29 00:00:00	2023-11-30	24	\N	\N	\N	\N
d528bfa8-87a5-42ae-82f5-d5e73dd362f7	005fa2e0-902e-4542-839f-04b73122e840	c705d2aa-bbbc-4f46-b5b2-3f58ee8580fb	WDH2403360088	Yang Tractor (C42804268A)	2023	2025-07-30 15:08:53.302674	2025-07-30 15:08:53.302677	2025-09-28 00:00:00	2023-09-29	24	\N	\N	\N	\N
3f213ac6-899a-411d-af58-71d36ef8da2d	005fa2e0-902e-4542-839f-04b73122e840	40287be8-f8ad-4733-b3bc-39baaca066ca	WDH2403360106	Yang Tractor (C42804261A)	2023	2025-07-30 15:08:53.360056	2025-07-30 15:08:53.360059	2025-11-18 00:00:00	2023-11-19	24	\N	\N	\N	\N
6e9d5f88-1b32-4e1e-a473-ca75a2f19f42	005fa2e0-902e-4542-839f-04b73122e840	da975ce7-b663-46d3-8c93-0bcaaec6a103	WDH2403360107	Yang Tractor (C42802908A)	2023	2025-07-30 15:08:53.416963	2025-07-30 15:08:53.416968	2025-11-01 00:00:00	2023-11-02	24	\N	\N	\N	\N
a4641a6d-dd0d-48c0-bbc2-f4966eb35192	005fa2e0-902e-4542-839f-04b73122e840	a4739340-c62d-49bb-ae66-4c68bda1e789	WDH2403360156	Yang Tractor (C42802379A)	2023	2025-07-30 15:08:53.473936	2025-07-30 15:08:53.473939	2025-11-25 00:00:00	2023-11-26	24	\N	\N	\N	\N
9c84a255-2abe-438b-8164-bf6aaebf523e	005fa2e0-902e-4542-839f-04b73122e840	03122504-0a13-4956-aebd-48fb49584347	WDH2403360159	Yang Tractor (C42802662A)	2023	2025-07-30 15:08:53.530932	2025-07-30 15:08:53.530936	2025-11-22 00:00:00	2023-11-23	24	\N	\N	\N	\N
827f987a-bbd4-4051-9ba2-9fb3b66751d1	005fa2e0-902e-4542-839f-04b73122e840	0b776384-895f-4989-895c-71957e78add5	WDH2403360177	Yang Tractor (C42802685A)	2023	2025-07-30 15:08:53.591708	2025-07-30 15:08:53.591723	2025-11-02 00:00:00	2023-11-03	24	\N	\N	\N	\N
0ce3da98-5cbe-4845-9ecc-fb6d6faf449f	005fa2e0-902e-4542-839f-04b73122e840	c6c86517-e109-44ba-ab86-ee3a174bb740	WDH24033602	Yang Tractor (C42804604A)	2023	2025-07-30 15:08:53.649098	2025-07-30 15:08:53.649101	2025-11-21 00:00:00	2023-11-22	24	\N	\N	\N	\N
5b9e79ae-a6de-4c29-bbfb-23944781c11a	005fa2e0-902e-4542-839f-04b73122e840	cca8dab6-fffe-4ec5-abab-664869fa52cb	WDH2403360443	Yang Tractor (C42602881A)	2023	2025-07-30 15:08:53.706145	2025-07-30 15:08:53.706149	2025-11-09 00:00:00	2023-11-10	24	\N	\N	\N	\N
34db407c-2423-4827-84ec-0fb2069c840e	005fa2e0-902e-4542-839f-04b73122e840	13de0de6-7758-4c5e-9f78-4a469e25787b	WDH2403360755	Yang Tractor (C42805347A)	2023	2025-07-30 15:08:53.763324	2025-07-30 15:08:53.763327	2025-11-18 00:00:00	2023-11-19	24	\N	\N	\N	\N
96e7b68c-a51b-4fc9-83f1-ec222cc726bc	005fa2e0-902e-4542-839f-04b73122e840	26f5a537-7c40-4fcc-9e63-c3c7b7cf9094	WDH2403360774	Yang Tractor (C42804635A)	2023	2025-07-30 15:08:53.820348	2025-07-30 15:08:53.820352	2025-11-15 00:00:00	2023-11-16	24	\N	\N	\N	\N
bc237a06-3773-4428-aaf9-9c026370aaa2	005fa2e0-902e-4542-839f-04b73122e840	310346d9-d3d8-4bd0-8ea8-1f3c30a8c3dc	WDH2403360783	Yang Tractor (C42805316A)	2023	2025-07-30 15:08:53.87842	2025-07-30 15:08:53.878424	2025-11-28 00:00:00	2023-11-29	24	\N	\N	\N	\N
51f240c9-26cb-4045-9801-a5bd37713c1c	005fa2e0-902e-4542-839f-04b73122e840	18a19cc8-7258-4656-adf6-0e02f149df4b	WDH240360057	Yang Tractor (C33604696A)	2023	2025-07-30 15:08:53.935558	2025-07-30 15:08:53.935562	2025-11-20 00:00:00	2023-11-21	24	\N	\N	\N	\N
877ac245-61ac-4ff8-bab7-1d34eb845b4c	005fa2e0-902e-4542-839f-04b73122e840	59d41c1b-a869-430b-9d70-986a969be08e	WDH2404560106	Yang Tractor (C42905679A)	2023	2025-07-30 15:08:53.993414	2025-07-30 15:08:53.993418	2025-11-13 00:00:00	2023-11-14	24	\N	\N	\N	\N
159278b5-a9ce-4f4e-9f7a-894e90a324dc	005fa2e0-902e-4542-839f-04b73122e840	d1da587e-27be-4a4b-bbd9-cf6320f6e0b5	WDH2404560125	Yang Tractor (C42905675A)	2023	2025-07-30 15:08:54.050502	2025-07-30 15:08:54.050506	2025-11-21 00:00:00	2023-11-22	24	\N	\N	\N	\N
e9610ac3-c91b-45ab-8ab0-c7eef979657c	005fa2e0-902e-4542-839f-04b73122e840	5214722e-ffe4-4e0f-9b4d-1d2b1f3c89b8	WDH2404560160	Yang Tractor (C42903618A)	2023	2025-07-30 15:08:54.107686	2025-07-30 15:08:54.107689	2025-11-02 00:00:00	2023-11-03	24	\N	\N	\N	\N
c76e8e93-a84b-49a7-8d91-8799e3fe32e5	005fa2e0-902e-4542-839f-04b73122e840	2eb1b0f3-586d-4690-8181-a261f153222f	WDH2404560191	Yang Tractor (C42905909A)	2023	2025-07-30 15:08:54.164896	2025-07-30 15:08:54.1649	2025-10-14 00:00:00	2023-10-15	24	\N	\N	\N	\N
07d445c8-f94c-4247-b891-00dfa9e0700f	005fa2e0-902e-4542-839f-04b73122e840	0666099f-1c30-41ea-9120-e17cc42c6f9a	WDH2404560203	Yang Tractor (C42905689A)	2023	2025-07-30 15:08:54.222363	2025-07-30 15:08:54.22239	2025-11-02 00:00:00	2023-11-03	24	\N	\N	\N	\N
96c00f72-abea-4293-b7a0-f237dbf3ccaf	005fa2e0-902e-4542-839f-04b73122e840	2c925ded-1116-4228-9133-29a247f98b7e	WDH2404560211	Yang Tractor (C4290561A)	2023	2025-07-30 15:08:54.279461	2025-07-30 15:08:54.279464	2025-11-20 00:00:00	2023-11-21	24	\N	\N	\N	\N
8d70ec28-c4b4-4740-a554-d1b988b4c282	005fa2e0-902e-4542-839f-04b73122e840	b736d599-38ab-4579-882a-a848da1780d4	WDH2404560221	Yang Tractor (C42905938A)	2023	2025-07-30 15:08:54.336734	2025-07-30 15:08:54.336738	2025-10-26 00:00:00	2023-10-27	24	\N	\N	\N	\N
e5248f34-60f1-42e1-9715-308ea427b8ed	005fa2e0-902e-4542-839f-04b73122e840	9e34c9c4-fcec-4cc8-b5a3-a67091d25a67	WDH2404560223	Yang Tractor (C42905625A)	2023	2025-07-30 15:08:54.393834	2025-07-30 15:08:54.393838	2025-11-30 00:00:00	2023-12-01	24	\N	\N	\N	\N
398a5e0e-f4dd-4577-bf5c-9cf6ae2d2d37	005fa2e0-902e-4542-839f-04b73122e840	28574d8d-a517-4937-a56b-790cdb73fd62	WDH2404560228	Yang Tractor (C42905914A)	2023	2025-07-30 15:08:54.450928	2025-07-30 15:08:54.450931	2025-10-25 00:00:00	2023-10-26	24	\N	\N	\N	\N
abdc8a0d-e823-48a7-83e9-5ad93f100482	005fa2e0-902e-4542-839f-04b73122e840	9396e1b9-2bae-424f-9370-4598f2834359	WDH2404560235	Yang Tractor (C42905936A)	2023	2025-07-30 15:08:54.508137	2025-07-30 15:08:54.508141	2025-11-20 00:00:00	2023-11-21	24	\N	\N	\N	\N
dbc0776a-d454-43fc-ac13-ca5303ef3d8b	005fa2e0-902e-4542-839f-04b73122e840	5fbb6866-4f96-4c1a-8664-67bb43c5d58f	WDH2404560236	Yang Tractor (C42905960A)	2023	2025-07-30 15:08:54.565357	2025-07-30 15:08:54.56536	2025-12-02 00:00:00	2023-12-03	24	\N	\N	\N	\N
bc5f87eb-99c1-41dc-b12e-73b7fea10005	005fa2e0-902e-4542-839f-04b73122e840	3cff917c-1c86-4450-a42a-64bcef02f39a	WDH2404560242	Yang Tractor (C42905928A)	2023	2025-07-30 15:08:54.622347	2025-07-30 15:08:54.622351	2025-12-02 00:00:00	2023-12-03	24	\N	\N	\N	\N
b23fcec7-6b87-4e62-9a90-48ca433ea043	005fa2e0-902e-4542-839f-04b73122e840	a0d9821a-7e01-4576-8b6e-44d7dc50f78b	WDH2404560243	Yang Tractor (C42905924A)	2023	2025-07-30 15:08:54.679489	2025-07-30 15:08:54.679493	2025-11-13 00:00:00	2023-11-14	24	\N	\N	\N	\N
cff31681-24ce-4363-a408-baa15e7ff8c5	005fa2e0-902e-4542-839f-04b73122e840	65d238d9-970d-475d-907a-df0cbc1740e2	WDH2404560246	Yang Tractor (C42905931A)	2023	2025-07-30 15:08:54.736426	2025-07-30 15:08:54.736429	2025-11-01 00:00:00	2023-11-02	24	\N	\N	\N	\N
4828776e-489a-4a4b-860e-ee8ed48a57f3	005fa2e0-902e-4542-839f-04b73122e840	2eb1b0f3-586d-4690-8181-a261f153222f	WDH2404560252	Yang Tractor (C43000176A)	2023	2025-07-30 15:08:54.793385	2025-07-30 15:08:54.793389	2025-10-14 00:00:00	2023-10-15	24	\N	\N	\N	\N
e2acb075-35a3-49f9-bd31-012d8d79fc1a	005fa2e0-902e-4542-839f-04b73122e840	667fd9e0-4506-47de-8059-e44524ebc231	WDH2404560261	Yang Tractor (C42905958A)	2023	2025-07-30 15:08:54.850802	2025-07-30 15:08:54.850806	2025-10-23 00:00:00	2023-10-24	24	\N	\N	\N	\N
0dc48fbf-0bf0-43db-a349-5a645536fa66	005fa2e0-902e-4542-839f-04b73122e840	7637620e-c776-4fcf-834e-8e5e2000c3ab	WDH2404560273	Yang Tractor (C42905962A)	2023	2025-07-30 15:08:54.907918	2025-07-30 15:08:54.907922	2025-11-30 00:00:00	2023-12-01	24	\N	\N	\N	\N
452cbb7a-910c-47aa-ba6e-cfd100b51e29	005fa2e0-902e-4542-839f-04b73122e840	e395f6ba-5dec-40bc-ad7c-2c5e4a4b191c	WDH2404560274	Yang Tractor (C42905946A)	2023	2025-07-30 15:08:54.965132	2025-07-30 15:08:54.965135	2025-11-22 00:00:00	2023-11-23	24	\N	\N	\N	\N
b1f41325-f65d-42f1-b31d-d3bfbd4e2a19	005fa2e0-902e-4542-839f-04b73122e840	50be6e5e-066b-47a4-b6d6-31b6f7765e56	WDH2404560279	Yang Tractor (C4290593A)	2023	2025-07-30 15:08:55.022247	2025-07-30 15:08:55.022251	2025-10-01 00:00:00	2023-10-02	24	\N	\N	\N	\N
8caf2079-d220-4d37-9190-08fbab1526e2	005fa2e0-902e-4542-839f-04b73122e840	b9c49222-4faa-414e-9727-46334e0e1632	WDH2404560284	Yang Tractor (C42905964A)	2023	2025-07-30 15:08:55.079323	2025-07-30 15:08:55.079326	2025-11-03 00:00:00	2023-11-04	24	\N	\N	\N	\N
e713940e-5e7f-4665-8690-68635f66d5cd	005fa2e0-902e-4542-839f-04b73122e840	fb5944c7-fa84-4b59-85e6-194c0f041736	WDH2404560297	Yang Tractor (C42905694A)	2023	2025-07-30 15:08:55.136464	2025-07-30 15:08:55.136469	2025-11-27 00:00:00	2023-11-28	24	\N	\N	\N	\N
a9854b65-bab8-4358-aec0-4c63764140ea	005fa2e0-902e-4542-839f-04b73122e840	68d8cb26-0d57-4b73-b271-b5570bc5b2ed	WDH2404560299	Yang Tractor (C43000197A)	2023	2025-07-30 15:08:55.193678	2025-07-30 15:08:55.193681	2025-11-21 00:00:00	2023-11-22	24	\N	\N	\N	\N
06868992-f6e9-4ce4-8087-a4404402b02e	005fa2e0-902e-4542-839f-04b73122e840	9aaf9ecc-0ea8-4078-ae1b-1499b1db1c35	WDH2405560065	Yang Tractor (C43203829A)	2023	2025-07-30 15:08:55.250973	2025-07-30 15:08:55.250977	2025-11-22 00:00:00	2023-11-23	24	\N	\N	\N	\N
f9ba277a-ead6-4af4-b1b8-8f36ec628671	005fa2e0-902e-4542-839f-04b73122e840	59d41c1b-a869-430b-9d70-986a969be08e	WDH240560106	Yang Tractor (C42905679A)	2023	2025-07-30 15:08:55.30806	2025-07-30 15:08:55.308064	2025-11-20 00:00:00	2023-11-21	24	\N	\N	\N	\N
fb019337-a280-43d1-a239-77f4de883fed	005fa2e0-902e-4542-839f-04b73122e840	ef3d277d-33d4-42fe-a443-f731de9da034	WDH2406360182	Yang Tractor (C43401510A)	2023	2025-07-30 15:08:55.365344	2025-07-30 15:08:55.365349	2025-12-02 00:00:00	2023-12-03	24	\N	\N	\N	\N
c1810bb1-e173-44f7-a9f8-a1f059459ee1	005fa2e0-902e-4542-839f-04b73122e840	08e13bf3-802f-4365-864b-04f225e033d7	WDH2406360212	Yang Tractor (C43401913A)	2023	2025-07-30 15:08:55.422449	2025-07-30 15:08:55.422452	2025-12-02 00:00:00	2023-12-03	24	\N	\N	\N	\N
24e83b37-6b64-4cbe-b6c6-c31761d24905	005fa2e0-902e-4542-839f-04b73122e840	d72b274a-2f54-445b-849a-c713a4709aee	WDH32902084A	Yang Tractor (C32902084A)	2023	2025-07-30 15:08:55.479358	2025-07-30 15:08:55.479361	2025-11-12 00:00:00	2023-11-13	24	\N	\N	\N	\N
\.


--
-- Name: customers customers_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.customers
    ADD CONSTRAINT customers_pkey PRIMARY KEY (id);


--
-- Name: employee_evaluations employee_evaluations_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.employee_evaluations
    ADD CONSTRAINT employee_evaluations_pkey PRIMARY KEY (id);


--
-- Name: inventory inventory_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.inventory
    ADD CONSTRAINT inventory_pkey PRIMARY KEY (id);


--
-- Name: job_cards job_cards_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.job_cards
    ADD CONSTRAINT job_cards_pkey PRIMARY KEY (id);


--
-- Name: media media_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.media
    ADD CONSTRAINT media_pkey PRIMARY KEY (id);


--
-- Name: service_requests service_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.service_requests
    ADD CONSTRAINT service_requests_pkey PRIMARY KEY (id);


--
-- Name: technician_logs technician_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.technician_logs
    ADD CONSTRAINT technician_logs_pkey PRIMARY KEY (id);


--
-- Name: tenants tenants_domain_unique; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.tenants
    ADD CONSTRAINT tenants_domain_unique UNIQUE (domain);


--
-- Name: tenants tenants_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.tenants
    ADD CONSTRAINT tenants_pkey PRIMARY KEY (id);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: vehicles vehicles_pkey; Type: CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.vehicles
    ADD CONSTRAINT vehicles_pkey PRIMARY KEY (id);


--
-- Name: customers customers_tenant_id_tenants_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.customers
    ADD CONSTRAINT customers_tenant_id_tenants_id_fk FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: inventory inventory_tenant_id_tenants_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.inventory
    ADD CONSTRAINT inventory_tenant_id_tenants_id_fk FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: job_cards job_cards_assigned_technician_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.job_cards
    ADD CONSTRAINT job_cards_assigned_technician_id_fkey FOREIGN KEY (assigned_technician_id) REFERENCES public.users(id);


--
-- Name: job_cards job_cards_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.job_cards
    ADD CONSTRAINT job_cards_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.users(id);


--
-- Name: job_cards job_cards_service_request_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.job_cards
    ADD CONSTRAINT job_cards_service_request_id_fkey FOREIGN KEY (service_request_id) REFERENCES public.service_requests(id);


--
-- Name: job_cards job_cards_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.job_cards
    ADD CONSTRAINT job_cards_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: media media_service_request_id_service_requests_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.media
    ADD CONSTRAINT media_service_request_id_service_requests_id_fk FOREIGN KEY (service_request_id) REFERENCES public.service_requests(id);


--
-- Name: media media_tenant_id_tenants_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.media
    ADD CONSTRAINT media_tenant_id_tenants_id_fk FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: media media_uploaded_by_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.media
    ADD CONSTRAINT media_uploaded_by_users_id_fk FOREIGN KEY (uploaded_by) REFERENCES public.users(id);


--
-- Name: service_requests service_requests_assigned_technician_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.service_requests
    ADD CONSTRAINT service_requests_assigned_technician_id_users_id_fk FOREIGN KEY (assigned_technician_id) REFERENCES public.users(id);


--
-- Name: service_requests service_requests_customer_id_customers_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.service_requests
    ADD CONSTRAINT service_requests_customer_id_customers_id_fk FOREIGN KEY (customer_id) REFERENCES public.customers(id);


--
-- Name: service_requests service_requests_tenant_id_tenants_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.service_requests
    ADD CONSTRAINT service_requests_tenant_id_tenants_id_fk FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: service_requests service_requests_vehicle_id_vehicles_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.service_requests
    ADD CONSTRAINT service_requests_vehicle_id_vehicles_id_fk FOREIGN KEY (vehicle_id) REFERENCES public.vehicles(id);


--
-- Name: technician_logs technician_logs_service_request_id_service_requests_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.technician_logs
    ADD CONSTRAINT technician_logs_service_request_id_service_requests_id_fk FOREIGN KEY (service_request_id) REFERENCES public.service_requests(id);


--
-- Name: technician_logs technician_logs_technician_id_users_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.technician_logs
    ADD CONSTRAINT technician_logs_technician_id_users_id_fk FOREIGN KEY (technician_id) REFERENCES public.users(id);


--
-- Name: technician_logs technician_logs_tenant_id_tenants_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.technician_logs
    ADD CONSTRAINT technician_logs_tenant_id_tenants_id_fk FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: users users_tenant_id_tenants_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_tenant_id_tenants_id_fk FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: vehicles vehicles_customer_id_customers_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.vehicles
    ADD CONSTRAINT vehicles_customer_id_customers_id_fk FOREIGN KEY (customer_id) REFERENCES public.customers(id);


--
-- Name: vehicles vehicles_tenant_id_tenants_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: neondb_owner
--

ALTER TABLE ONLY public.vehicles
    ADD CONSTRAINT vehicles_tenant_id_tenants_id_fk FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: cloud_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE cloud_admin IN SCHEMA public GRANT ALL ON SEQUENCES TO neon_superuser WITH GRANT OPTION;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: cloud_admin
--

ALTER DEFAULT PRIVILEGES FOR ROLE cloud_admin IN SCHEMA public GRANT ALL ON TABLES TO neon_superuser WITH GRANT OPTION;


--
-- PostgreSQL database dump complete
--

