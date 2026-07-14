-- Lock down has_role: only signed-in users + backend need it
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

-- Split editions SELECT so the anon path never calls has_role
DROP POLICY "Published editions are publicly readable" ON public.editions;

CREATE POLICY "Published editions are publicly readable"
  ON public.editions FOR SELECT
  USING (status = 'published');

CREATE POLICY "Admins can read all editions"
  ON public.editions FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));