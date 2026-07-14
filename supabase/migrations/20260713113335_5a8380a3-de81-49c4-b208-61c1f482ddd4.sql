CREATE POLICY "Edition files are publicly readable"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'editions');

CREATE POLICY "Admins can upload edition files"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'editions' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update edition files"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'editions' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete edition files"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'editions' AND public.has_role(auth.uid(), 'admin'));